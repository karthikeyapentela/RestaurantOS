import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// null until real keys are in .env.local, so the app still runs without them
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
