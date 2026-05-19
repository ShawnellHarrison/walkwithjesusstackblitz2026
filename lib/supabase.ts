import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
};

export type ActivityLog = {
  id: string;
  user_id: string;
  activity_type: string;
  steps: number;
  minutes: number;
  miles: number;
  calories: number;
  heart_rate: number | null;
  mood: string | null;
  note: string | null;
  created_at: string;
};

export type ReflectionEntry = {
  id: string;
  user_id: string;
  mood: string | null;
  reflection: string | null;
  scripture: string | null;
  gratitude: string | null;
  created_at: string;
};

export type PrayerEntry = {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  audio_url: string | null;
  is_private: boolean;
  created_at: string;
};

export type SharedPrayer = {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  audio_url: string | null;
  category: string;
  is_anonymous: boolean;
  prayed_count: number;
  created_at: string;
  profiles?: { display_name: string | null; avatar_url: string | null };
};

export type PrayerResponse = {
  id: string;
  shared_prayer_id: string;
  user_id: string;
  message: string;
  created_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string;
  price_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
};
