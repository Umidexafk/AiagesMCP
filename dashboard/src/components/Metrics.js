"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Metrics;
const lucide_react_1 = require("lucide-react");
function Metrics({ totalBlocked }) {
    return (<div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex flex-row items-center justify-between space-y-0 pb-2">
          <h3 className="tracking-tight text-sm font-medium">Total Blocked Threats</h3>
          <lucide_react_1.ShieldAlert className="h-4 w-4 text-red-500"/>
        </div>
        <div className="text-2xl font-bold">{totalBlocked}</div>
        <p className="text-xs text-gray-400 mt-1">All-time blocked malicious payloads</p>
      </div>

      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex flex-row items-center justify-between space-y-0 pb-2">
          <h3 className="tracking-tight text-sm font-medium">Proxy Status</h3>
          <lucide_react_1.ShieldCheck className="h-4 w-4 text-green-500"/>
        </div>
        <div className="text-2xl font-bold">Active</div>
        <p className="text-xs text-gray-400 mt-1">AegisMCP is monitoring traffic</p>
      </div>

      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
        <div className="flex flex-row items-center justify-between space-y-0 pb-2">
          <h3 className="tracking-tight text-sm font-medium">System Health</h3>
          <lucide_react_1.Activity className="h-4 w-4 text-blue-500"/>
        </div>
        <div className="text-2xl font-bold">Optimal</div>
        <p className="text-xs text-gray-400 mt-1">Latencies &lt; 100ms</p>
      </div>
    </div>);
}
