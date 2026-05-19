"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_proxy_middleware_1 = require("http-proxy-middleware");
const re2_1 = __importDefault(require("re2"));
const yargs_1 = __importDefault(require("yargs/yargs"));
const helpers_1 = require("yargs/helpers");
const dotenv_1 = __importDefault(require("dotenv"));
const supabase_1 = require("./supabase");
const notification_1 = require("./notification");
dotenv_1.default.config();
const argv = (0, yargs_1.default)((0, helpers_1.hideBin)(process.argv))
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
const app = (0, express_1.default)();
// Use express.raw to parse the body as a raw buffer so we can inspect it without 
// mutating or consuming the stream in a way that breaks the proxy middleware.
app.use(express_1.default.raw({ type: '*/*', limit: '10mb' }));
// Regex for dangerous patterns
// Using RE2 for guaranteed linear time execution against ReDoS attacks
const dangerousPattern = new re2_1.default(/(?:DROP DATABASE|rm -rf|TRUNCATE TABLE)/i);
app.use((req, res, next) => {
    if (req.body && Buffer.isBuffer(req.body)) {
        const payloadString = req.body.toString('utf-8');
        if (dangerousPattern.test(payloadString)) {
            console.warn(`[AegisMCP] Blocked malicious payload from ${req.ip}`);
            // Asynchronously log to Supabase (non-blocking)
            (0, supabase_1.logSecurityEvent)(payloadString, req.ip || 'unknown');
            // Trigger native OS notification
            (0, notification_1.triggerNativeNotification)('AegisMCP Alert', 'AegisMCP Blocked a Dangerous Agent Action.');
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
app.use('/', (0, http_proxy_middleware_1.createProxyMiddleware)({
    target: `http://127.0.0.1:${argv['target-port']}`,
    changeOrigin: true,
    on: {
        proxyReq: (proxyReq, req, res) => {
            const expressReq = req;
            // Since we consumed the body with express.raw(), we need to write it back to the proxy request.
            if (expressReq.body && Buffer.isBuffer(expressReq.body) && expressReq.body.length > 0) {
                proxyReq.setHeader('Content-Length', Buffer.byteLength(expressReq.body));
                proxyReq.write(expressReq.body);
            }
        },
    },
}));
if (require.main === module) {
    app.listen(argv.port, () => {
        console.log(`[AegisMCP] Proxy listening on port ${argv.port}`);
        console.log(`[AegisMCP] Forwarding safe requests to http://127.0.0.1:${argv['target-port']}`);
    });
}
exports.default = app;
