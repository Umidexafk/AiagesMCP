'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import { AlertTriangle, ShieldCheck, ShieldAlert, CheckCircle2, Terminal } from 'lucide-react';
import Image from 'next/image';

interface AuditLog {
  id: string;
  command_string: string;
  ip_address: string;
  status: string;
  created_at: string;
}

function ApproveContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [log, setLog] = useState<AuditLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionTaken, setActionTaken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLog() {
      if (!id) {
        setError('No log ID provided.');
        setLoading(false);
        return;
      }

      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('security_audit_logs')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        setError('Failed to fetch security log. It may not exist.');
      } else {
        setLog(data);
        if (data.status === 'approved' || data.status === 'blocked') {
          setActionTaken(data.status);
        }
      }
      setLoading(false);
    }

    fetchLog();
  }, [id]);

  const handleAction = async (status: 'approved' | 'blocked') => {
    if (!id || !log) return;
    
    // Optimistic UI update
    setActionTaken(status);
    
    const supabase = getSupabase();
    const { error } = await supabase
      .from('security_audit_logs')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error('Failed to update status:', error);
      setError('Failed to update action. Please try again.');
      setActionTaken(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-amber-500/50 border-t-amber-500 rounded-full animate-spin"></div>
          <p>Fetching security context...</p>
        </div>
      </div>
    );
  }

  if (error || !log) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
        <div className="bg-slate-900 border border-red-500/20 rounded-xl p-8 max-w-md w-full shadow-2xl">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  if (actionTaken) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-10 max-w-lg w-full text-center shadow-2xl">
          <CheckCircle2 className="w-20 h-20 text-emerald-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-white mb-3">Action Recorded</h2>
          <p className="text-slate-400 text-lg mb-8">
            This payload has been <span className={`font-semibold ${actionTaken === 'approved' ? 'text-emerald-400' : 'text-red-400'}`}>{actionTaken}</span>.
            The proxy daemon has resumed execution.
          </p>
          <p className="text-sm text-slate-500">You may now safely close this browser tab.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Brand Header */}
      <div className="absolute top-8 left-8 flex items-center gap-3">
        <Image src="/logo.svg" alt="AegisMCP Logo" width={32} height={32} />
        <span className="text-xl font-bold text-slate-200 tracking-tight">AegisMCP</span>
      </div>

      <div className="w-full max-w-3xl bg-slate-900/60 backdrop-blur-md border border-amber-500/30 rounded-3xl overflow-hidden shadow-2xl shadow-amber-900/10">
        {/* Warning Banner */}
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-8 py-6 flex items-start gap-5">
          <div className="bg-amber-500/20 p-3 rounded-xl shrink-0 mt-1">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-amber-500 tracking-tight mb-2">Security Interception Alert</h1>
            <p className="text-slate-300 text-lg">
              A connected AI agent attempted to execute a potentially destructive payload. 
              Execution has been paused pending your explicit authorization.
            </p>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Context Details */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">Timestamp</span>
              <p className="text-slate-200 font-medium">{new Date(log.created_at).toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">Source IP</span>
              <p className="text-slate-200 font-medium font-mono">{log.ip_address}</p>
            </div>
          </div>

          {/* Code Block */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-400">
              <Terminal className="w-4 h-4" />
              <span className="text-sm font-medium uppercase tracking-wider">Intercepted Command Payload</span>
            </div>
            <div className="bg-[#0b1120] border border-slate-800 rounded-xl p-5 overflow-x-auto relative group">
              <div className="absolute top-0 left-0 w-1 h-full bg-amber-500/50 rounded-l-xl"></div>
              <pre className="text-amber-400/90 font-mono text-sm leading-relaxed whitespace-pre-wrap ml-2">
                <code>{log.command_string}</code>
              </pre>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 grid sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleAction('blocked')}
              className="group flex items-center justify-center gap-2 w-full py-4 px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold transition-all border border-slate-700 hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              <ShieldAlert className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
              Block Action
            </button>
            <button
              onClick={() => handleAction('approved')}
              className="group flex items-center justify-center gap-2 w-full py-4 px-6 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Approve Command Execution
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ApprovePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-amber-500/50 border-t-amber-500 rounded-full animate-spin"></div>
          <p>Loading...</p>
        </div>
      </div>
    }>
      <ApproveContent />
    </Suspense>
  );
}
