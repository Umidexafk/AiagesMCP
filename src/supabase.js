"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logSecurityEvent = void 0;

const supabase_js_1 = require("@supabase/supabase-js");
const dotenv_1 = require("dotenv");
dotenv_1.config();

let _client = null;

const getClient = () => {
  if (_client) return _client;
  const url = process.env.SUPABASE_URL || '';
  const key = process.env.SUPABASE_KEY || '';
  if (url && key) {
    _client = (0, supabase_js_1.createClient)(url, key);
    console.log('[AegisMCP] Supabase client initialized.');
  }
  return _client;
};

const logSecurityEvent = async (commandString, ipAddress) => {
  const client = getClient();
  if (!client) {
    console.warn('[AegisMCP] Supabase is not configured. Skipping security audit log.');
    return;
  }
  try {
    const { error } = await client
      .from('security_audit_logs')
      .insert([{ command_string: commandString, ip_address: ipAddress }]);
    if (error) {
      console.error('[AegisMCP] Failed to log to Supabase:', error);
    } else {
      console.log('[AegisMCP] Successfully logged blocked payload to Supabase.');
    }
  } catch (err) {
    console.error('[AegisMCP] Unexpected error:', err);
  }
};

exports.logSecurityEvent = logSecurityEvent;
