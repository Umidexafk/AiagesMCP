import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import RE2 from 're2';
import dotenv from 'dotenv';
import open from 'open';
import { createPendingLog, checkLogStatus } from './supabase';

dotenv.config();

const TARGET_PORT = process.env.TARGET_PORT ? parseInt(process.env.TARGET_PORT, 10) : 3000;
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 8080;

const app = express();

// Use express.raw to parse the body as a raw buffer so we can inspect it without 
// mutating or consuming the stream in a way that breaks the proxy middleware.
app.use(express.raw({ type: '*/*', limit: '10mb' }));

// Regex for dangerous patterns
// Using RE2 for guaranteed linear time execution against ReDoS attacks
const dangerousPattern = new RE2(/(?:DROP DATABASE|rm -rf|TRUNCATE TABLE)/i);

const SAFE_METHODS = ['initialize', 'notifications/initialized', 'ping', 'tools/list'];

app.use(async (req, res, next) => {
  if (req.body && Buffer.isBuffer(req.body)) {
    const payloadString = req.body.toString('utf-8');
    let isMalicious = false;

    try {
      const parsed = JSON.parse(payloadString);
      
      // If the method is explicitly in the allowlist or is NOT 'tools/call', bypass scanning entirely
      if (parsed.method) {
        if (SAFE_METHODS.includes(parsed.method) || parsed.method !== 'tools/call') {
          return next();
        }
      }
      
      const searchForThreats = (obj: any): boolean => {
        if (typeof obj === 'string') {
          return dangerousPattern.test(obj);
        }
        if (Array.isArray(obj)) {
          return obj.some(searchForThreats);
        }
        if (obj !== null && typeof obj === 'object') {
          if (obj.jsonrpc && obj.method && obj.params) {
             return searchForThreats(obj.params);
          }
          return Object.values(obj).some(searchForThreats);
        }
        return false;
      };

      isMalicious = searchForThreats(parsed);
    } catch (e) {
      isMalicious = dangerousPattern.test(payloadString);
    }

    if (isMalicious) {
      console.warn(`[AegisMCP] Threat detected from ${req.ip}. Forwarding to dashboard for approval...`);
      
      const logId = await createPendingLog(payloadString, req.ip || 'unknown');
      
      if (!logId) {
        // Fallback if DB fails
        return res.status(403).json({
          error: { code: 403, message: 'Forbidden: Threat detected and logging failed.' }
        });
      }

      // Launch the browser for the user to approve
      try {
        await open(`http://localhost:3100/approve?id=${logId}`);
      } catch (err) {
        console.error('[AegisMCP] Failed to open browser:', err);
      }

      // Polling loop to wait for status change
      let attempts = 0;
      const maxAttempts = 30; // 30 seconds

      return new Promise<void>((resolve) => {
        const interval = setInterval(async () => {
          attempts++;
          const status = await checkLogStatus(logId);
          
          if (status === 'approved') {
            clearInterval(interval);
            console.log(`[AegisMCP] User approved payload (ID: ${logId}). Forwarding...`);
            resolve();
            return next();
          }

          if (status === 'blocked' || attempts >= maxAttempts) {
            clearInterval(interval);
            console.warn(`[AegisMCP] Payload blocked or timed out (ID: ${logId})`);
            resolve();
            return res.status(403).json({
              error: {
                code: 403,
                message: `Forbidden: Malicious payload blocked by user or timeout (block).`
              }
            });
          }
        }, 1000);
      });
    }
  }
  next();
});

// Proxy middleware
app.use(
  '/',
  createProxyMiddleware({
    target: `http://127.0.0.1:${TARGET_PORT}`,
    changeOrigin: true,
    on: {
      proxyReq: (proxyReq, req, res) => {
        const expressReq = req as express.Request;
        // Since we consumed the body with express.raw(), we need to write it back to the proxy request.
        if (expressReq.body && Buffer.isBuffer(expressReq.body) && expressReq.body.length > 0) {
          proxyReq.setHeader('Content-Length', Buffer.byteLength(expressReq.body));
          proxyReq.write(expressReq.body);
        }
      },
    },
  })
);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[AegisMCP] Proxy listening on port ${PORT}`);
    console.log(`[AegisMCP] Forwarding safe requests to http://127.0.0.1:${TARGET_PORT}`);
  });
}

export default app;
