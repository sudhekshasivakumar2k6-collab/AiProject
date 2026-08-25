import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://crrgadmzhutbbfbnktvn.supabase.co';

const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_z7OsBy0BVBXelawdHEhjJA_qYpO7LLp';

export const supabase = createClient(supabaseUrl, supabaseKey);
