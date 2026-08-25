import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://crrgadmzhutbbfbnktvn.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_z7OsBy0BVBXelawdHEhjJA_qYpO7LLp';

export const supabase = createClient(supabaseUrl, supabaseKey);
