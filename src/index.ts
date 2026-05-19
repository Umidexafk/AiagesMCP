import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import RE2 from 're2';
import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';
import dotenv from 'dotenv';
import { logSecurityEvent } from './supabase';
import { triggerNativeNotification } from './notification';

dotenv.config();

const argv = yargs(hideBin(process.argv))
  .option('target-port', {
    alias: 't',
    type: 'number',
    description: 'Target port to proxy safe requests to',
    default: 3000,
  })
  .option('port', {
    alias: 'p',
    type: 'number',
    description: 'Port for the proxy to listen on',
    default: 8080,
  })
  .parseSync();

const app = express();

// Use express.raw to parse the body as a raw buffer so we can inspect it without 
// mutating or consuming the stream in a way that breaks the proxy middleware.
app.use(express.raw({ type: '*/*', limit: '10mb' }));

// Regex for dangerous patterns
// Using RE2 for guaranteed linear time execution against ReDoS attacks
const dangerousPattern = new RE2(/(?:DROP DATABASE|rm -rf|TRUNCATE TABLE)/i);

app.use((req, res, next) => {
  if (req.body && Buffer.isBuffer(req.body)) {
    const payloadString = req.body.toString('utf-8');
    if (dangerousPattern.test(payloadString)) {
      console.warn(`[AegisMCP] Blocked malicious payload from ${req.ip}`);
      
      // Asynchronously log to Supabase (non-blocking)
      logSecurityEvent(payloadString, req.ip || 'unknown');

      // Trigger native OS notification
      triggerNativeNotification('AegisMCP Alert', 'AegisMCP Blocked a Dangerous Agent Action.');

      res.status(403).json({
        error: {
          code: 403,
          message: 'Forbidden: Malicious payload detected by AegisMCP.'
        }
      });
      return;
    }
  }
  next();
});

// Proxy middleware
app.use(
  '/',
  createProxyMiddleware({
    target: `http://127.0.0.1:${argv['target-port']}`,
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
  app.listen(argv.port as number, () => {
    console.log(`[AegisMCP] Proxy listening on port ${argv.port}`);
    console.log(`[AegisMCP] Forwarding safe requests to http://127.0.0.1:${argv['target-port']}`);
  });
}

export default app;
