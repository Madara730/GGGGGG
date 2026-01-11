import { createClient } from '@supabase/supabase-js';

// Configuration object for Supabase credentials
// Hardcoded as per instructions to avoid process.env issues during Vercel/Replit deployment
const CONFIG = {
  SUPABASE_URL: 'https://chusvhzyqvgxbxudmnsl.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_K3WeV8ieU_V3yxo1YQtQqg_NiDiXeVN'
};

export const supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

export const formatError = (error: any): string => {
  if (!error) return 'Unknown error occurred';
  if (error.message) return error.message;
  return JSON.stringify(error);
};