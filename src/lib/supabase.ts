import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type SupabaseClientType = SupabaseClient;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Environment variables checked inside getter functions

let anonClient: SupabaseClientType | null = null;
let serviceRoleClient: SupabaseClientType | null = null;

export function getSupabaseClient(): SupabaseClientType {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase environment variables are not set");
  }
  if (!anonClient) {
    anonClient = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: false,
      },
    });
  }

  return anonClient;
}

export function getSupabaseServiceRoleClient(): SupabaseClientType {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error("Supabase environment variables are not set");
  }
  if (!serviceRoleClient) {
    serviceRoleClient = createClient(supabaseUrl!, supabaseServiceRoleKey!, {
      auth: {
        persistSession: false,
      },
    });
  }

  return serviceRoleClient;
}


