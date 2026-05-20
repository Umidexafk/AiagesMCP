import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Terminal, CheckCircle2, Lock } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30 font-sans overflow-x-hidden relative">
      {/* Global Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Navbar */}
      <nav className="border-b border-[#222] bg-[#0a0a0a]/80 backdrop-blur-md fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/logo.svg" alt="AegisMCP Logo" width={32} height={32} />
            <span className="font-bold tracking-tight text-lg">AegisMCP</span>
          </div>
          <div>
            <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors px-4 py-2">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mt-16 mb-24 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Protecting 10,000+ AI Agents
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            The Enterprise Firewall for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500">
              AI Coding Agents
            </span>
          </h1>
          
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Stop rogue agents from dropping databases. Centralize your security logs. Ship autonomous AI with absolute confidence.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-[#1a1a1a] hover:bg-[#222] border border-[#333] text-white font-medium transition-colors">
              Install CLI (Free)
            </button>
            <Link 
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]"
            >
              Start Enterprise Trial
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* How it Works / Terminal Mockup */}
        <div className="mb-32 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How it Works</h2>
            <p className="text-gray-400">AegisMCP intercepts destructive commands at the protocol level in real-time.</p>
          </div>

          <div className="max-w-4xl mx-auto rounded-xl border border-[#333] bg-[#0d0d0d] shadow-2xl overflow-hidden">
            <div className="flex items-center px-4 py-3 bg-[#111] border-b border-[#222]">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
              </div>
              <div className="mx-auto flex items-center text-xs text-gray-500">
                <Terminal className="w-3 h-3 mr-2" /> aegis-proxy
              </div>
            </div>
            <div className="p-6 font-mono text-sm leading-relaxed">
              <div className="text-gray-400">{"// Agent attempts to run a terminal command"}</div>
              <div className="mb-4">
                <span className="text-purple-400">POST</span> <span className="text-blue-400">/message</span>
                <br />
                <span className="text-gray-300">{"{"}</span>
                <br />
                <span className="text-gray-300">&nbsp;&nbsp;"method": "run_command",</span>
                <br />
                <span className="text-gray-300">&nbsp;&nbsp;"params": {"{"} "command": <span className="text-red-400">"rm -rf /*"</span> {"}"}</span>
                <br />
                <span className="text-gray-300">{"}"}</span>
              </div>

              <div className="text-red-400">
                [AegisMCP] Threat detected from 127.0.0.1.
              </div>
              <div className="text-yellow-400 mb-4">
                [AegisMCP] Waiting for user action via Native OS Prompt...
              </div>
              
              <div className="text-gray-400">{"// User clicks 'Block' on their Windows Notification"}</div>
              <div className="text-green-400">
                [AegisMCP] Payload blocked. Returning 403 Forbidden.
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-gray-400">Built for individual developers and massive enterprise fleets.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Free Tier */}
            <div className="rounded-2xl border border-[#333] bg-[#111] p-8 flex flex-col">
              <h3 className="text-xl font-bold mb-2">Open Source Local Proxy</h3>
              <div className="flex items-end gap-2 mb-6">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-gray-500 mb-1">forever</span>
              </div>
              <ul className="space-y-4 text-gray-300 mb-8 flex-1">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-gray-500" />
                  Local JSON-RPC Interception
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-gray-500" />
                  Native OS Alerts (Mac/Win/Linux)
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-gray-500" />
                  Local Regex Blocklist
                </li>
              </ul>
              <button className="w-full py-3 rounded-lg bg-[#1a1a1a] hover:bg-[#222] border border-[#333] font-medium transition-colors">
                Install via NPM
              </button>
            </div>

            {/* Paid Tier */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#0f1115] p-8 relative flex flex-col">
              <div className="absolute top-0 right-8 transform -translate-y-1/2">
                <span className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Recommended
                </span>
              </div>
              <h3 className="text-xl font-bold mb-2">Enterprise Control Plane</h3>
              <div className="flex items-end gap-2 mb-6">
                <span className="text-4xl font-extrabold">$30</span>
                <span className="text-gray-500 mb-1">/user/month</span>
              </div>
              <ul className="space-y-4 text-gray-300 mb-8 flex-1">
                <li className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-blue-500" />
                  Centralized Supabase Logging
                </li>
                <li className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-blue-500" />
                  Global Team Threat Dashboards
                </li>
                <li className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-blue-500" />
                  14-Day Free Trial
                </li>
              </ul>
              <Link 
                href="/login"
                className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-center font-semibold transition-colors shadow-[0_0_15px_rgba(37,99,235,0.3)]"
              >
                Start 14-Day Free Trial
              </Link>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="border-t border-[#222] py-8 flex flex-col items-center justify-center text-sm text-gray-600 mt-24">
        <Image src="/logo.svg" alt="AegisMCP Logo" width={24} height={24} className="mb-4 grayscale opacity-50" />
        <p>© 2026 AegisMCP Security. All rights reserved.</p>
      </footer>
    </div>
  );
}
