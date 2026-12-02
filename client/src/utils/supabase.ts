import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'supabase_config';

const DEFAULT_CONFIG: SupabaseConfig = {
  url: 'https://ebisabrznbstamvwzuol.supabase.co',
  anonKey: 'sb_publishable_fjr7Oz9Dv2SWjnoe02Bz9w_WpoQlphV',
};

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

let client: SupabaseClient | null = null;

export function getSupabaseConfig(): SupabaseConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as SupabaseConfig;
    if (!parsed.url || !parsed.anonKey) return DEFAULT_CONFIG;
    return parsed;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  client = null;
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
  client = null;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (client) return client;
  const config = getSupabaseConfig();
  try {
    client = createClient(config.url, config.anonKey);
    return client;
  } catch {
    return null;
  }
}

export function hasSupabaseConfig(): boolean {
  return true;
}

export function isUsingDefaultConfig(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return !raw;
  } catch {
    return true;
  }
}
