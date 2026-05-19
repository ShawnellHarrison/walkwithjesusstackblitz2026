'use client';

import { useState } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { BottomNav, TopNav } from '@/components/nav';
import { User, CreditCard as Edit2, Check, X, Settings, Star, LogOut, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, loading } = useProtectedRoute();
  const { profile, refreshProfile, signOut } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setDisplayName(profile?.display_name || '');
    setBio(profile?.bio || '');
    setEditing(true);
  };

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName.trim(), bio: bio.trim(), updated_at: new Date().toISOString() })
      .eq('id', user.id);
    if (error) {
      toast.error('Failed to save profile.');
    } else {
      await refreshProfile();
      toast.success('Profile updated.');
      setEditing(false);
    }
    setSaving(false);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      <TopNav title="Profile" showProfile={false} />

      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Avatar & Name */}
        <div className="bg-white rounded-3xl p-6 shadow-warm border border-gold-100/50 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-sunrise flex items-center justify-center mx-auto mb-3 shadow-gold text-2xl font-bold text-white">
            {(profile?.display_name?.[0] || user.email?.[0] || 'G').toUpperCase()}
          </div>

          {editing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-2.5 rounded-xl border border-gold-200 bg-cream-50 text-center text-stone-800 font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-gold-400/50"
              />
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A brief bio..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-gold-200 bg-cream-50 text-center text-stone-600 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 resize-none"
              />
              <div className="flex gap-2 justify-center">
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="flex items-center gap-1.5 btn-gold px-5 py-2 text-sm font-semibold disabled:opacity-60"
                >
                  <Check size={14} />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-stone-100 text-stone-600 text-sm font-medium hover:bg-stone-200 transition-colors"
                >
                  <X size={14} />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="font-serif text-2xl font-bold text-stone-800">
                {profile?.display_name || user.email?.split('@')[0]}
              </h2>
              {profile?.bio && (
                <p className="text-stone-500 text-sm mt-1 leading-relaxed">{profile.bio}</p>
              )}
              <p className="text-stone-400 text-xs mt-2">{user.email}</p>
              <button
                onClick={startEdit}
                className="mt-3 inline-flex items-center gap-1.5 text-gold-600 text-sm font-medium hover:underline"
              >
                <Edit2 size={13} />
                Edit Profile
              </button>
            </>
          )}
        </div>

        {/* Membership */}
        <Link href="/premium" className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-warm border border-gold-100/50 hover:shadow-warm-lg transition-all group">
          <div className="w-10 h-10 bg-gold-100 rounded-xl flex items-center justify-center">
            <Star size={18} className="text-gold-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-stone-800">Grace Plus</p>
            <p className="text-stone-400 text-xs">Upgrade for $2.75/month</p>
          </div>
          <ArrowRight size={15} className="text-gold-400 group-hover:translate-x-1 transition-transform" />
        </Link>

        {/* Settings */}
        <Link href="/settings" className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-warm border border-gold-100/50 hover:shadow-warm-lg transition-all group">
          <div className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center">
            <Settings size={18} className="text-stone-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-stone-800">Settings</p>
            <p className="text-stone-400 text-xs">Notifications, privacy, account</p>
          </div>
          <ArrowRight size={15} className="text-stone-300 group-hover:translate-x-1 transition-transform" />
        </Link>

        {/* Member Since */}
        <div className="bg-white rounded-2xl p-4 shadow-warm border border-gold-100/50 flex items-center gap-3">
          <User size={16} className="text-stone-400" />
          <div>
            <p className="text-stone-500 text-xs">Walking with grace since</p>
            <p className="text-stone-700 font-medium text-sm">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                : 'Recently'}
            </p>
          </div>
        </div>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 p-4 bg-white rounded-2xl shadow-warm border border-stone-200 text-stone-500 hover:text-rose-600 hover:border-rose-200 transition-all font-medium text-sm"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
