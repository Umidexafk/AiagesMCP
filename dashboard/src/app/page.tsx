'use client';

import { useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabase';
import Metrics from '@/components/Metrics';
import LiveFeed from '@/components/LiveFeed';
import ThreatChart from '@/components/ThreatChart';
import { Shield } from 'lucide-react';

export default function Dashboard() {
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let supabase;
    try {
      supabase = getSupabase();
    } catch (e: any) {
      setError(e.message);
      return;
    }

    // Initial fetch
    const fetchLogs = async () => {
      const { data, error: fetchErr } = await supabase
        .from('security_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (fetchErr) {
        console.error('Error fetching logs:', fetchErr);
      } else if (data) {
        setLogs(data);
      }
    };

    fetchLogs();

    // Subscribe to real-time inserts
    const channel = supabase
      .channel('public:security_audit_logs')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'security_audit_logs' },
        (payload: any) => {
          setLogs((current) => [payload.new, ...current]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-8 max-w-md text-center space-y-4">
          <Shield className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold">Configuration Required</h2>
          <p className="text-gray-400 text-sm">Set <code className="text-red-400">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="text-red-400">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your <code>.env.local</code> file.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans selection:bg-red-500/30">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <Shield className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">AegisMCP Security</h1>
              <p className="text-gray-400 text-sm mt-1">Enterprise Control Plane</p>
            </div>
          </div>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            Real-time Sync Active
          </div>
        </div>

        {/* Dashboard Content */}
        <Metrics totalBlocked={logs.length} />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 h-[500px]">
          <div className="col-span-4 h-full">
            <ThreatChart logs={logs} />
          </div>
          <div className="col-span-3 h-full">
            <LiveFeed logs={logs} />
          </div>
        </div>
      </div>
    </div>
  );
}
