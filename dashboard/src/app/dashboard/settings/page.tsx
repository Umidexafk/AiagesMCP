'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import { Key, Copy, Check, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function loadSettings() {
      const supabase = getSupabase();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/login');
        return;
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .select('team_api_key')
        .eq('id', session.user.id)
        .single();

      if (data && !error) {
        setApiKey(data.team_api_key);
      }
      setLoading(false);
    }

    loadSettings();
  }, [router]);

  const copyToClipboard = async () => {
    if (!apiKey) return;
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy API key', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-blue-500">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans selection:bg-blue-500/30">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4 pb-6 border-b border-white/10">
          <Link href="/dashboard" className="p-2 hover:bg-white/5 rounded-full transition-colors text-gray-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Settings</h1>
            <p className="text-gray-400 text-sm mt-1">Manage your team and API configurations.</p>
          </div>
        </div>

        {/* API Key Card */}
        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-blue-500/5 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="flex items-start gap-4 relative z-10">
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <Key className="w-6 h-6 text-blue-400" />
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Team API Key</h2>
                <p className="text-gray-400 text-sm">
                  Use this key to authenticate your local AegisMCP proxy daemon. 
                  Set it as <code className="text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded mx-1">AEGIS_API_KEY</code> in your environment variables.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 font-mono text-sm text-gray-300 break-all">
                  {apiKey || 'No API key found. Please contact support.'}
                </div>
                {apiKey && (
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all border border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.2)] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-black"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy Key'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
