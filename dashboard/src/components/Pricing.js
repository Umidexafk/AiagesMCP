"use strict";
'use client';
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Pricing;
const react_1 = __importDefault(require("react"));
const lucide_react_1 = require("lucide-react");
function Pricing({ isExpired = false }) {
    return (<div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#333] bg-[#111] p-8 shadow-2xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-red-500/20 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>

        <div className="text-center space-y-2 mb-8 relative z-10">
          <div className="mx-auto bg-red-500/10 w-16 h-16 rounded-full flex items-center justify-center mb-4 border border-red-500/20">
            {isExpired ? (<lucide_react_1.AlertTriangle className="w-8 h-8 text-red-500"/>) : (<lucide_react_1.ShieldCheck className="w-8 h-8 text-red-500"/>)}
          </div>
          
          {isExpired ? (<>
              <h2 className="text-3xl font-bold tracking-tight text-red-400">14-Day Trial Expired</h2>
              <p className="text-gray-400">Your free access has ended. Upgrade to the Enterprise Control Plane to keep monitoring your agents.</p>
            </>) : (<>
              <h2 className="text-3xl font-bold tracking-tight">Enterprise Control Plane</h2>
              <p className="text-gray-400">Unlock the central dashboard to monitor and protect your entire team's AI agents in real-time.</p>
            </>)}
        </div>

        <div className="bg-[#1a1a1a] rounded-xl p-6 mb-8 border border-[#222] relative z-10">
          <div className="flex items-end justify-center space-x-2 mb-6">
            <span className="text-5xl font-extrabold">$30</span>
            <span className="text-gray-400 mb-1">/dev/month</span>
          </div>

          <ul className="space-y-4 text-sm text-gray-300">
            <li className="flex items-center">
              <lucide_react_1.Globe className="w-5 h-5 mr-3 text-red-400"/>
              Centralized Threat Dashboard
            </li>
            <li className="flex items-center">
              <lucide_react_1.Zap className="w-5 h-5 mr-3 text-red-400"/>
              Real-time Global Interceptions
            </li>
            <li className="flex items-center">
              <lucide_react_1.Lock className="w-5 h-5 mr-3 text-red-400"/>
              Advanced Policy Management
            </li>
          </ul>
        </div>

        <button onClick={() => alert("Paddle Checkout would open here!")} className="relative z-10 w-full rounded-lg bg-red-600 hover:bg-red-500 py-3.5 px-4 text-center font-semibold text-white transition-all duration-200 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_25px_rgba(220,38,38,0.5)]">
          {isExpired ? 'Upgrade to Reactivate Dashboard' : 'Upgrade to Enterprise Control Plane'}
        </button>
        
        <p className="text-center text-xs text-gray-500 mt-4 relative z-10">
          Secure payment processing by Paddle. Cancel anytime.
        </p>
      </div>
    </div>);
}
