#!/usr/bin/env node

import { Command } from 'commander';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const program = new Command();

const APP_DIR = path.join(os.homedir(), '.aegismcp');
const PID_FILE = path.join(APP_DIR, 'proxy.pid');
const CONFIG_FILE = path.join(APP_DIR, 'config.json');

if (!fs.existsSync(APP_DIR)) {
  fs.mkdirSync(APP_DIR, { recursive: true });
}

function readConfig(): Record<string, string> {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    }
  } catch (e) {
    // ignore malformed config
  }
  return {};
}

function writeConfig(data: Record<string, string>): void {
  const existing = readConfig();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ ...existing, ...data }, null, 2));
}

function getPid(): number | null {
  if (fs.existsSync(PID_FILE)) {
    try {
      const pidStr = fs.readFileSync(PID_FILE, 'utf-8');
      const pid = parseInt(pidStr, 10);
      if (!isNaN(pid)) {
        return pid;
      }
    } catch (e) {
      // Ignore read errors
    }
  }
  return null;
}

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return false;
  }
}

program
  .name('aegis-proxy')
  .description('AegisMCP Security Proxy CLI')
  .version('1.0.0');

program
  .command('start')
  .description('Start the AegisMCP proxy in the background')
  .option('-p, --port <port>', 'Port to listen on', '8080')
  .option('-t, --target-port <port>', 'Target port to proxy safe requests to', '3000')
  .action((options) => {
    const existingPid = getPid();
    if (existingPid && isRunning(existingPid)) {
      console.log(`[AegisMCP] Already running (PID: ${existingPid}).`);
      return;
    }

    // Determine the path to the server script based on environment (ts-node vs compiled node)
    const isTsNode = process.execArgv.some((arg) => arg.includes('ts-node')) || __filename.endsWith('.ts');
    
    let command = process.execPath;
    let args: string[] = [];

    if (isTsNode) {
      // Find ts-node
      const tsNodeBin = path.join(__dirname, '..', 'node_modules', '.bin', 'ts-node');
      command = process.platform === 'win32' ? `${tsNodeBin}.cmd` : tsNodeBin;
      if (!fs.existsSync(command) && process.platform === 'win32') {
         // Fallback to npx on Windows if bin is messy
         command = 'npx.cmd';
         args = ['ts-node', path.join(__dirname, 'server.ts')];
      } else if (!fs.existsSync(command)) {
         command = 'npx';
         args = ['ts-node', path.join(__dirname, 'server.ts')];
      } else {
         args = [path.join(__dirname, 'server.ts')];
      }
    } else {
      args = [path.join(__dirname, 'server.js')];
    }

    // Load .env from the project root explicitly so we can bake the values
    // directly into the daemon's environment — dotenv in server.ts runs relative
    // to CWD which is unreliable for detached processes.
    const envPath = path.resolve(__dirname, '..', '.env');
    const dotenvResult = require('dotenv').config({ path: envPath });
    if (dotenvResult.error) {
      console.warn(`[AegisMCP] Warning: Could not load .env from ${envPath}`);
    }

    // Also read the local config file to inject the team API key if present
    const config = readConfig();

    const env = {
      ...process.env,
      PORT: options.port,
      TARGET_PORT: options.targetPort,
      // Config file takes precedence over .env for the API key
      ...(config.team_api_key ? { AEGIS_API_KEY: config.team_api_key } : {}),
    };

    const child = spawn(command, args, {
      detached: true,
      stdio: 'ignore', // Detach completely
      env,
      cwd: path.resolve(__dirname, '..'),
      windowsHide: true,
    });

    if (child.pid !== undefined) {
      fs.writeFileSync(PID_FILE, child.pid.toString());
      console.log('AegisMCP is now ACTIVE.');
      child.unref(); // Allow parent to exit independently
    } else {
      console.error('Failed to start AegisMCP proxy.');
    }
  });

program
  .command('stop')
  .description('Stop the running AegisMCP proxy')
  .action(() => {
    const pid = getPid();
    if (pid && isRunning(pid)) {
      try {
        process.kill(pid); // Send SIGTERM
        fs.unlinkSync(PID_FILE);
        console.log('AegisMCP is DEACTIVATED.');
      } catch (e: any) {
        console.error(`Failed to stop process ${pid}: ${e.message}`);
      }
    } else {
      console.log('AegisMCP is not currently running.');
      if (fs.existsSync(PID_FILE)) {
        fs.unlinkSync(PID_FILE); // Clean up stale pid file
      }
    }
  });

program
  .command('status')
  .description('Check if the AegisMCP proxy is running')
  .action(() => {
    const pid = getPid();
    if (pid && isRunning(pid)) {
      console.log(`AegisMCP is ACTIVE (PID: ${pid}).`);
    } else {
      console.log('AegisMCP is INACTIVE.');
      if (fs.existsSync(PID_FILE)) {
        fs.unlinkSync(PID_FILE);
      }
    }
  });

program
  .command('login <apiKey>')
  .description('Authenticate the proxy with your AegisMCP dashboard API key')
  .action((apiKey: string) => {
    if (!apiKey || apiKey.trim().length === 0) {
      console.error('[AegisMCP] Error: API key cannot be empty.');
      process.exit(1);
    }

    writeConfig({ team_api_key: apiKey.trim() });
    console.log('✓ AegisMCP API key saved successfully.');
    console.log(`  Config location: ${CONFIG_FILE}`);
    console.log('  Run "aegis-proxy start" to activate the proxy with your key.');
  });

program.parse(process.argv);
