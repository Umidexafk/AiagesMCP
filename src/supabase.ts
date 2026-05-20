import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import os from 'os';

let supabase: SupabaseClient | null = null;

const CONFIG_FILE = path.join(os.homedir(), '.aegismcp', 'config.json');

function readLocalConfig(): Record<string, string> {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    }
  } catch (e) {
    // ignore malformed config
  }
  return {};
}

function getTeamApiKey(): string | null {
  // Config file takes highest priority (set via `aegis-proxy login`)
  const config = readLocalConfig();
  if (config.team_api_key) return config.team_api_key;
  // Fallback to environment variable (set via .env or daemon env)
  return process.env.AEGIS_API_KEY || null;
}

export const getSupabaseClient = () => {
  if (supabase) return supabase;
  
  // Ensure env vars are loaded if this is called early
  dotenv.config();
  
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_KEY || '';
  
  console.log(`[AegisMCP-Debug] SUPABASE_URL: ${supabaseUrl ? 'SET' : 'MISSING'}`);
  console.log(`[AegisMCP-Debug] SUPABASE_KEY: ${supabaseKey ? 'SET' : 'MISSING'}`);

  if (supabaseUrl && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey);
  }
  return supabase;
};

/**
 * Asynchronously logs a security event to the Supabase database with 'pending' status.
 * Returns the generated log ID, or null if it fails.
 */
export const createPendingLog = async (commandString: string, ipAddress: string): Promise<string | null> => {
  const client = getSupabaseClient();
  if (!client) {
    console.warn('[AegisMCP] Supabase is not configured. Skipping security audit log.');
    return null;
  }

  try {
    const teamApiKey = getTeamApiKey();
    if (!teamApiKey) {
      console.warn('[AegisMCP] No team API key found. Running in local-only mode — threat blocked locally but not logged to dashboard.');
      return null;
    }

    const { data, error } = await client
      .from('security_audit_logs')
      .insert([
        {
          command_string: commandString,
          ip_address: ipAddress,
          status: 'pending',
          team_api_key: teamApiKey
        },
      ])
      .select('id')
      .single();

    if (error) {
      console.error('[AegisMCP] Failed to insert security log into Supabase:', error);
      return null;
    }
    
    console.log(`[AegisMCP] Successfully logged pending payload to Supabase (ID: ${data.id}).`);
    return data.id;
  } catch (error) {
    console.error('[AegisMCP] Unexpected error while logging to Supabase:', error);
    return null;
  }
};

/**
 * Checks the status of a specific security audit log.
 */
export const checkLogStatus = async (id: string): Promise<string | null> => {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('security_audit_logs')
      .select('status')
      .eq('id', id)
      .single();

    if (error) return null;
    return data?.status || null;
  } catch (error) {
    return null;
  }
};
