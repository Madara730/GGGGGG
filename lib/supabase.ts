import { createClient } from '@supabase/supabase-js';

// Hardcoded credentials as per instructions
const SUPABASE_URL = 'https://chusvhzyqvgxbxudmnsl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_K3WeV8ieU_V3yxo1YQtQqg_NiDiXeVN';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const formatError = (error: any): string => {
  if (!error) return 'Unknown error occurred';
  if (error.message) return error.message;
  return JSON.stringify(error);
};