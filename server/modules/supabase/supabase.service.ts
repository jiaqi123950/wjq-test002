import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Injectable, type OnModuleInit } from '@nestjs/common';

const DEFAULT_URL = 'https://ebisabrznbstamvwzuol.supabase.co';
const DEFAULT_ANON_KEY =
  'sb_publishable_fjr7Oz9Dv2SWjnoe02Bz9w_WpoQlphV';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private defaultClient: SupabaseClient;

  onModuleInit(): void {
    this.defaultClient = createClient(DEFAULT_URL, DEFAULT_ANON_KEY);
  }

  getClient(customUrl?: string, customKey?: string): SupabaseClient {
    if (customUrl && customKey) {
      return createClient(customUrl, customKey);
    }
    return this.defaultClient;
  }
}
