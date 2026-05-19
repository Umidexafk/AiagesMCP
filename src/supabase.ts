import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

let supabase: SupabaseClient | null = null;

export const getSupabaseClient = () => {
  if (supabase) return supabase;
  
  // Ensure env vars are loaded if this is called early
  dotenv.config();
  
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_KEY || '';
  
  console.log(`[AegisMCP-Debug] SUPABASE_URL: ${supabaseUrl ? 'SET' : 'MISSING'}`);
  console.log(`[AegisMCP-Debug] SUPABASE_KEY: ${supabaseKey ? 'SET' : 'MISSING'}`);

  if (supabaseUrl && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey);
  }
  return supabase;
};

/**
 * Asynchronously logs a security event to the Supabase database.
 * Does not throw errors, to prevent crashing the proxy.
 */
export const logSecurityEvent = async (commandString: string, ipAddress: string) => {
  const client = getSupabaseClient();
  if (!client) {
    console.warn('[AegisMCP] Supabase is not configured. Skipping security audit log.');
    return;
  }

  try {
    const { error } = await client
      .from('security_audit_logs')
      .insert([
        {
          command_string: commandString,
          ip_address: ipAddress,
        },
      ]);

    if (error) {
      console.error('[AegisMCP] Failed to insert security log into Supabase:', error);
    } else {
      console.log('[AegisMCP] Successfully logged blocked payload to Supabase.');
    }
  } catch (error) {
    console.error('[AegisMCP] Unexpected error while logging to Supabase:', error);
  }
};
