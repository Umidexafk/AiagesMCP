'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import Image from 'next/image';
import Metrics from '@/components/Metrics';
import LiveFeed from '@/components/LiveFeed';
import ThreatChart from '@/components/ThreatChart';
import Pricing from '@/components/Pricing';
import { Shield, LogOut, Loader2 } from 'lucide-react';

export default function Dashboard() {
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userApiKey, setUserApiKey] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let supabase: any;
    try {
      supabase = getSupabase();
    } catch (e: any) {
      setError(e.message);
      setLoadingAuth(false);
      return;
    }

    const checkAuthAndAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }
      
      setUser(session.user);

      // Check subscription status from users_billing
      const { data: billing, error: billingErr } = await supabase
        .from('users_billing')
        .select('status, trial_start_date')
        .eq('user_id', session.user.id)
        .single();

      if (billingErr && billingErr.code !== 'PGRST116') {
        console.error('Error fetching billing:', billingErr);
      }

      // If no record exists (e.g. user created before the trigger), default to a new trial
      const currentStatus = billing?.status || 'trialing';
      const trialStartDate = billing?.trial_start_date ? new Date(billing.trial_start_date) : new Date();

      // Fetch team_api_key
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('team_api_key')
        .eq('id', session.user.id)
        .single();
      
      const apiKey = profile?.team_api_key || null;
      setUserApiKey(apiKey);

      // If active, grant access immediately
      if (currentStatus === 'active') {
        setHasAccess(true);
        setIsExpired(false);
        if (apiKey) startListeningForLogs(supabase, apiKey);
      } else if (currentStatus === 'trialing') {
        // Calculate trial duration
        const now = new Date();
        const diffTime = now.getTime() - trialStartDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);

        if (diffDays > 14) {
          // Trial expired
          setHasAccess(false);
          setIsExpired(true);
        } else {
          // Trial active
          setHasAccess(true);
          setIsExpired(false);
          if (apiKey) startListeningForLogs(supabase, apiKey);
        }
      } else {
        // 'inactive' or other status
        setHasAccess(false);
        setIsExpired(false);
      }
      
      setLoadingAuth(false);
    };

    checkAuthAndAccess();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event: string, session: any) => {
      if (event === 'SIGNED_OUT' || !session) {
        router.push('/login');
      } else if (event === 'SIGNED_IN') {
        checkAuthAndAccess();
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  const startListeningForLogs = (supabase: any, teamApiKey: string) => {
    // Initial fetch
    const fetchLogs = async () => {
      const { data, error: fetchErr } = await supabase
        .from('security_audit_logs')
        .select('*')
        .eq('team_api_key', teamApiKey)
        .order('created_at', { ascending: false })
        .limit(50);

      if (fetchErr) {
        console.error('Error fetching logs:', fetchErr);
      } else if (data) {
        setLogs(data);
      }
    };

    fetchLogs();

    // Cleanup existing channel if it exists
    if ((window as any).auditChannel) {
      supabase.removeChannel((window as any).auditChannel);
    }

    // Subscribe to real-time inserts with a unique topic to prevent StrictMode clashes
    const channel = supabase
      .channel(`audit_logs_${Date.now()}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'security_audit_logs', filter: `team_api_key=eq.${teamApiKey}` },
        (payload: any) => {
          setLogs((current) => [payload.new, ...current]);
        }
      )
      .subscribe();

    // Store channel in window to cleanup later if needed
    (window as any).auditChannel = channel;
  };

  useEffect(() => {
    return () => {
      if ((window as any).auditChannel) {
        const supabase = getSupabase();
        supabase.removeChannel((window as any).auditChannel);
      }
    };
  }, []);

  const handleLogout = async () => {
    const supabase = getSupabase();
    await supabase.auth.signOut();
  };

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

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-red-500">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="relative">
        <div className="absolute top-4 right-4 z-50">
          <button 
            onClick={handleLogout}
            className="flex items-center text-sm text-gray-400 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
        <Pricing isExpired={isExpired} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans selection:bg-red-500/30 relative">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Image src="/logo.svg" alt="AegisMCP Logo" width={24} height={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">AegisMCP Security</h1>
              <p className="text-gray-400 text-sm mt-1">Enterprise Control Plane</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              Real-time Sync Active
            </div>
            <button 
              onClick={() => router.push('/dashboard/settings')}
              className="flex items-center text-sm text-gray-400 hover:text-white transition-colors"
            >
              Settings
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center text-sm text-gray-400 hover:text-white transition-colors"
              title={user?.email}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </button>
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
