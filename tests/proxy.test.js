"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const http_1 = __importDefault(require("http"));
const supabaseService = __importStar(require("../src/supabase"));
(0, node_test_1.describe)('AegisMCP Proxy', () => {
    let targetServer;
    let proxyServer;
    (0, node_test_1.before)(async () => {
        // Mock logSecurityEvent to track calls without hitting Supabase
        supabaseService.logSecurityEvent = async (cmd, ip) => {
            supabaseService.logSecurityEvent.called = true;
            supabaseService.logSecurityEvent.callCount = (supabaseService.logSecurityEvent.callCount || 0) + 1;
        };
        supabaseService.logSecurityEvent.called = false;
        supabaseService.logSecurityEvent.callCount = 0;
        // Dummy target server on port 3001
        targetServer = http_1.default.createServer((req, res) => {
            let body = '';
            req.on('data', chunk => body += chunk.toString());
            req.on('end', () => {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, bodyReceived: body }));
            });
        });
        await new Promise((resolve) => targetServer.listen(3001, resolve));
        // Force argv for proxy
        process.argv = ['node', 'index.js', '--port', '8081', '--target-port', '3001'];
        // Re-import to pick up new argv
        delete require.cache[require.resolve('../src/index')];
        const proxyModule = require('../src/index').default;
        // Start Proxy server on port 8081 for testing
        proxyServer = proxyModule.listen(8081);
    });
    (0, node_test_1.after)(async () => {
        targetServer.close();
        proxyServer.close();
    });
    (0, node_test_1.it)('should forward safe requests to the target port', async () => {
        const payload = JSON.stringify({ jsonrpc: '2.0', method: 'test', params: {}, id: 1 });
        const res = await fetch('http://localhost:8081/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
        });
        node_assert_1.default.strictEqual(res.status, 200);
        const data = await res.json();
        node_assert_1.default.deepStrictEqual(data, { success: true, bodyReceived: payload });
        node_assert_1.default.strictEqual(supabaseService.logSecurityEvent.callCount, 0);
    });
    (0, node_test_1.it)('should block requests with malicious payloads and log asynchronously without blocking', async () => {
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
        node_assert_1.default.strictEqual(res.status, 403);
        node_assert_1.default.deepStrictEqual(data, {
            error: {
                code: 403,
                message: 'Forbidden: Malicious payload detected by AegisMCP.'
            }
        });
        // Ensure the response was fast (under 100ms)
        node_assert_1.default.ok(endTime - startTime < 100, `Response took ${endTime - startTime}ms, should be < 100ms`);
        // Ensure the asynchronous log function was called
        node_assert_1.default.strictEqual(supabaseService.logSecurityEvent.called, true);
        node_assert_1.default.strictEqual(supabaseService.logSecurityEvent.callCount, 1);
    });
});
