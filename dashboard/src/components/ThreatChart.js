"use strict";
'use client';
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ThreatChart;
const recharts_1 = require("recharts");
const date_fns_1 = require("date-fns");
function ThreatChart({ logs }) {
    // Aggregate logs by hour:minute to show recent real-time activity
    const chartData = logs.reduce((acc, log) => {
        const time = (0, date_fns_1.format)((0, date_fns_1.parseISO)(log.created_at), 'HH:mm');
        const existing = acc.find(item => item.time === time);
        if (existing) {
            existing.blocked += 1;
        }
        else {
            acc.push({ time, blocked: 1 });
        }
        return acc;
    }, []).reverse();
    // If there's only 1 data point, duplicate it so Recharts can draw a line/area
    if (chartData.length === 1) {
        chartData.unshift({ time: 'Start', blocked: 0 });
    }
    return (<div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm h-full flex flex-col">
      <div className="flex flex-col space-y-1.5 p-6 border-b border-border">
        <h3 className="font-semibold leading-none tracking-tight">Blocked Commands over Time</h3>
        <p className="text-sm text-gray-400">Recent breakdown of intercepted threats.</p>
      </div>
      <div className="p-6 pt-6 flex-1 min-h-[300px] w-full">
        <recharts_1.ResponsiveContainer width="100%" height="100%">
          <recharts_1.AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <recharts_1.CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333"/>
            <recharts_1.XAxis dataKey="time" stroke="#888" fontSize={12} tickLine={false} axisLine={false}/>
            <recharts_1.Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }} itemStyle={{ color: '#ef4444' }}/>
            <recharts_1.Area type="monotone" dataKey="blocked" stroke="#ef4444" fillOpacity={1} fill="url(#colorBlocked)"/>
          </recharts_1.AreaChart>
        </recharts_1.ResponsiveContainer>
      </div>
    </div>);
}
