"use strict";
'use client';
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = LiveFeed;
const date_fns_1 = require("date-fns");
const formatPayload = (rawString) => {
    try {
        const parsed = JSON.parse(rawString);
        if (parsed.method && parsed.params) {
            // Try to find the specific command/sql within the params
            const findCommand = (obj) => {
                if (!obj || typeof obj !== 'object')
                    return null;
                if (obj.cmd)
                    return obj.cmd;
                if (obj.sql)
                    return obj.sql;
                for (const key of Object.keys(obj)) {
                    const found = findCommand(obj[key]);
                    if (found)
                        return found;
                }
                return null;
            };
            const specificCommand = findCommand(parsed.params);
            if (specificCommand) {
                return `Attempted to ${parsed.method === 'exec' ? 'run' : parsed.method} ${specificCommand}`;
            }
            return `Called method: ${parsed.method}`;
        }
        return rawString;
    }
    catch (e) {
        return rawString; // fallback to raw string if it's not JSON
    }
};
function LiveFeed({ logs }) {
    return (<div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden h-full">
      <div className="flex flex-col space-y-1.5 p-6 border-b border-border">
        <h3 className="font-semibold leading-none tracking-tight">Live Interceptions</h3>
        <p className="text-sm text-gray-400">Real-time feed of blocked malicious requests.</p>
      </div>
      <div className="p-0">
        <div className="relative w-full overflow-auto max-h-[400px]">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b sticky top-0 bg-card z-10">
              <tr className="border-b border-border transition-colors hover:bg-white/5 data-[state=selected]:bg-muted">
                <th className="h-10 px-4 text-left align-middle font-medium text-gray-400">Time</th>
                <th className="h-10 px-4 text-left align-middle font-medium text-gray-400">Payload Summary</th>
                <th className="h-10 px-4 text-left align-middle font-medium text-gray-400">Source IP</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {logs.map((log) => (<tr key={log.id} className="border-b border-border transition-colors hover:bg-white/5 data-[state=selected]:bg-muted">
                  <td className="p-4 align-middle whitespace-nowrap text-gray-300">
                    {(0, date_fns_1.formatDistanceToNow)(new Date(log.created_at), { addSuffix: true })}
                  </td>
                  <td className="p-4 align-middle font-mono text-red-400 text-xs truncate max-w-[300px]" title={log.command_string}>
                    {formatPayload(log.command_string)}
                  </td>
                  <td className="p-4 align-middle text-gray-300">
                    {log.ip_address}
                  </td>
                </tr>))}
              {logs.length === 0 && (<tr>
                  <td colSpan={3} className="p-4 text-center text-gray-500 h-24">No threats intercepted yet.</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>);
}
