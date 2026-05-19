import { supabase } from './supabase';

export type SharedPrayerFull = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  category: string;
  is_anonymous: boolean;
  audio_url: string | null;
  prayed_count: number;
  status: string;
  created_at: string;
  updated_at: string;
  profiles?: { display_name: string | null; avatar_url: string | null } | null;
  has_prayed?: boolean;
  encouragement_count?: number;
};

export type PrivatePrayer = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  audio_url: string | null;
  mood: string | null;
  created_at: string;
};

export type PrayerEncouragement = {
  id: string;
  prayer_id: string;
  user_id: string;
  message: string;
  created_at: string;
};

export const PRESET_ENCOURAGEMENTS = [
  'Praying with you 🙏',
  'God is near ✨',
  'Peace over you 🕊️',
  'Stay encouraged ❤️',
  'You are not alone 🙌',
] as const;

export const PRAYER_CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'healing', label: 'Healing' },
  { value: 'anxiety', label: 'Anxiety' },
  { value: 'gratitude', label: 'Gratitude' },
  { value: 'family', label: 'Family' },
  { value: 'grief', label: 'Grief' },
  { value: 'strength', label: 'Strength' },
  { value: 'guidance', label: 'Guidance' },
  { value: 'purpose', label: 'Purpose' },
  { value: 'other', label: 'Other' },
] as const;

// ─── READ ─────────────────────────────────────────────────────────────────────

export async function getSharedPrayers(
  category: string = 'all',
  limit: number = 30
): Promise<SharedPrayerFull[]> {
  const { data: me } = await supabase.auth.getUser();
  const myId = me?.user?.id;

  let query = supabase
    .from('shared_prayers')
    .select(`
      *,
      profiles(display_name, avatar_url)
    `)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (category !== 'all') {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;

  if (!data || !myId) return (data as SharedPrayerFull[]) ?? [];

  // Fetch which prayers the current user has prayed
  const ids = data.map((p) => p.id);
  const { data: reactions } = await supabase
    .from('prayer_reactions')
    .select('prayer_id')
    .eq('user_id', myId)
    .in('prayer_id', ids);

  const prayedSet = new Set(reactions?.map((r) => r.prayer_id) ?? []);

  return data.map((p) => ({
    ...(p as SharedPrayerFull),
    has_prayed: prayedSet.has(p.id),
  }));
}

export async function getMySharedPrayers(): Promise<SharedPrayerFull[]> {
  const { data, error } = await supabase
    .from('shared_prayers')
    .select('*, profiles(display_name, avatar_url)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as SharedPrayerFull[]) ?? [];
}

export async function getMyPrivatePrayers(): Promise<PrivatePrayer[]> {
  const { data, error } = await supabase
    .from('private_prayers')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getPrayerEncouragements(prayerId: string): Promise<PrayerEncouragement[]> {
  const { data, error } = await supabase
    .from('prayer_encouragements')
    .select('*')
    .eq('prayer_id', prayerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

// ─── CREATE ────────────────────────────────────────────────────────────────────

export async function createSharedPrayer(params: {
  title: string;
  body: string;
  category: string;
  is_anonymous: boolean;
  audio_url?: string | null;
}): Promise<SharedPrayerFull> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('shared_prayers')
    .insert({
      user_id: user.id,
      title: params.title.trim(),
      body: params.body.trim(),
      category: params.category,
      is_anonymous: params.is_anonymous,
      audio_url: params.audio_url ?? null,
      status: 'active',
    })
    .select('*, profiles(display_name, avatar_url)')
    .single();
  if (error) throw error;
  return data as SharedPrayerFull;
}

export async function createPrivatePrayer(params: {
  title: string;
  body: string;
  mood?: string | null;
  audio_url?: string | null;
}): Promise<PrivatePrayer> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('private_prayers')
    .insert({
      user_id: user.id,
      title: params.title.trim(),
      body: params.body.trim(),
      mood: params.mood ?? null,
      audio_url: params.audio_url ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as PrivatePrayer;
}

export async function deletePrivatePrayer(id: string): Promise<void> {
  const { error } = await supabase
    .from('private_prayers')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// ─── AUDIO UPLOAD ─────────────────────────────────────────────────────────────

export async function uploadPrayerAudio(file: File): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const ext = file.name.split('.').pop() ?? 'webm';
  const path = `${user.id}/${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from('prayer-audio')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('prayer-audio')
    .getPublicUrl(data.path);

  return publicUrl;
}

export async function deletePrayerAudio(audioUrl: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const urlParts = audioUrl.split('/prayer-audio/');
  if (urlParts.length < 2) return;

  await supabase.storage.from('prayer-audio').remove([urlParts[1]]);
}

// ─── REACTIONS ─────────────────────────────────────────────────────────────────

export async function markPrayerAsPrayed(prayerId: string): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase.rpc('increment_prayed_count', {
    p_prayer_id: prayerId,
    p_user_id: user.id,
  });
  if (error) throw error;
  return data as number;
}

// ─── ENCOURAGEMENTS ────────────────────────────────────────────────────────────

export async function createEncouragement(
  prayerId: string,
  message: string
): Promise<PrayerEncouragement> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  if (!PRESET_ENCOURAGEMENTS.includes(message as any)) {
    throw new Error('Message must be one of the preset encouragements');
  }

  const { data, error } = await supabase
    .from('prayer_encouragements')
    .insert({ prayer_id: prayerId, user_id: user.id, message })
    .select()
    .single();
  if (error) throw error;
  return data as PrayerEncouragement;
}

// ─── REPORTS ──────────────────────────────────────────────────────────────────

export async function reportPrayer(prayerId: string, reason: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('prayer_reports')
    .insert({ prayer_id: prayerId, user_id: user.id, reason });
  if (error) throw error;
}

// ─── LISTENS ──────────────────────────────────────────────────────────────────

export async function recordPrayerListen(prayerId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('prayer_listens')
    .insert({ prayer_id: prayerId, user_id: user.id });
}
