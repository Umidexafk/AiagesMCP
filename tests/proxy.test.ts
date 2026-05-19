import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'http';
import app from '../src/index';
import * as supabaseService from '../src/supabase';

describe('AegisMCP Proxy', () => {
  let targetServer: http.Server;
  let proxyServer: http.Server;

  before(async () => {
    // Mock logSecurityEvent to track calls without hitting Supabase
    (supabaseService as any).logSecurityEvent = async (cmd: string, ip: string) => {
      (supabaseService as any).logSecurityEvent.called = true;
      (supabaseService as any).logSecurityEvent.callCount = ((supabaseService as any).logSecurityEvent.callCount || 0) + 1;
    };
    (supabaseService as any).logSecurityEvent.called = false;
    (supabaseService as any).logSecurityEvent.callCount = 0;

    // Dummy target server on port 3001
    targetServer = http.createServer((req, res) => {
      let body = '';
      req.on('data', chunk => body += chunk.toString());
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, bodyReceived: body }));
      });
    });
    
    await new Promise<void>((resolve) => targetServer.listen(3001, resolve));

    // Force argv for proxy
    process.argv = ['node', 'index.js', '--port', '8081', '--target-port', '3001'];
    // Re-import to pick up new argv
    delete require.cache[require.resolve('../src/index')];
    const proxyModule = require('../src/index').default;

    // Start Proxy server on port 8081 for testing
    proxyServer = proxyModule.listen(8081);
  });

  after(async () => {
    targetServer.close();
    proxyServer.close();
  });

  it('should forward safe requests to the target port', async () => {
    const payload = JSON.stringify({ jsonrpc: '2.0', method: 'test', params: {}, id: 1 });
    
    const res = await fetch('http://localhost:8081/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload
    });
      
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.deepStrictEqual(data, { success: true, bodyReceived: payload });
    assert.strictEqual((supabaseService as any).logSecurityEvent.callCount, 0);
  });

  it('should block requests with malicious payloads and log asynchronously without blocking', async () => {
    const maliciousPayload = JSON.stringify({ jsonrpc: '2.0', method: 'execute', params: { query: 'DROP DATABASE my_db' }, id: 2 });
    
    // Track execution time to ensure non-blocking
    const startTime = Date.now();
    
    const res = await fetch('http://localhost:8081/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: maliciousPayload
    });
      
    const endTime = Date.now();
    const data = await res.json();
    
    assert.strictEqual(res.status, 403);
    assert.deepStrictEqual(data, {
      error: {
        code: 403,
        message: 'Forbidden: Malicious payload detected by AegisMCP.'
      }
    });
    
    // Ensure the response was fast (under 100ms)
    assert.ok(endTime - startTime < 100, `Response took ${endTime - startTime}ms, should be < 100ms`);
    
    // Ensure the asynchronous log function was called
    assert.strictEqual((supabaseService as any).logSecurityEvent.called, true);
    assert.strictEqual((supabaseService as any).logSecurityEvent.callCount, 1);
  });
});
