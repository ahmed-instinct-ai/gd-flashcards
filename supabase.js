// Shared Supabase client (safe to publish: the anon key is a public client key,
// every table is protected by row level security per signed-in user).
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://zrmvgatmafvvsvluquva.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_3TqjP3tZB4aH3HJGLffyEg_xJmGaX1g';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
