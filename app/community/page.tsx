'use client';

import { useEffect, useState } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { supabase, SharedPrayer } from '@/lib/supabase';
import { BottomNav } from '@/components/nav';
import { Users, HandHelping, Heart, PersonStanding, Plus, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { PRAYER_CATEGORIES } from '@/lib/data';

type PrayerWithProfile = SharedPrayer & {
  profiles?: { display_name: string | null };
};

export default function CommunityPage() {
  const { user, loading } = useProtectedRoute();
  const [prayers, setPrayers] = useState<PrayerWithProfile[]>([]);
  const [totalMovers] = useState(5218);

  useEffect(() => {
    if (user) {
      supabase
        .from('shared_prayers')
        .select('*, profiles(display_name)')
        .order('created_at', { ascending: false })
        .limit(5)
        .then(({ data }) => setPrayers((data as PrayerWithProfile[]) || []));
    }
  }, [user]);

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      {/* Header */}
      <div className="bg-[#faf7f2] px-5 pt-safe pt-5 pb-3 max-w-lg mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-stone-800">Community</h1>
          <div className="w-9 h-9 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <Users size={16} className="text-stone-500" />
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-4">
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-warm-lg">
          <img
            src="https://images.pexels.com/photos/1624496/pexels-photo-1624496.jpeg?auto=compress&cs=tinysrgb&w=800"
            alt="Community walking"
            className="w-full h-40 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a0e05]/85 via-[#2d1e0f]/50 to-transparent" />
          <div className="absolute inset-0 p-5 flex flex-col justify-end">
            <p className="font-serif text-white text-xl font-bold leading-snug">You&apos;re not alone.</p>
            <p className="text-cream-200/80 text-sm mt-1">
              {totalMovers.toLocaleString()} people are walking with faith today.
            </p>
          </div>
        </div>

        {/* Community Stats Row */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: PersonStanding, label: 'Moving today', value: '5.2K', color: 'text-teal-600', bg: 'bg-teal-50' },
            { icon: HandHelping, label: 'Prayers lifted', value: '12K+', color: 'text-gold-600', bg: 'bg-gold-50' },
            { icon: Heart, label: 'Encouragements', value: '48K', color: 'text-rose-500', bg: 'bg-rose-50' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="bg-white rounded-2xl p-4 shadow-warm border border-stone-100 text-center">
              <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <Icon size={16} className={color} />
              </div>
              <p className="font-bold text-stone-800 text-base">{value}</p>
              <p className="text-stone-400 text-[10px] mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>

        {/* Prayer Wall Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-stone-700 text-base">Prayer Wall</h2>
            <Link href="/prayer-wall" className="flex items-center gap-0.5 text-gold-600 text-xs font-semibold hover:underline">
              See All <ChevronRight size={13} />
            </Link>
          </div>

          {prayers.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center shadow-warm border border-stone-100">
              <HandHelping size={28} className="text-stone-300 mx-auto mb-2" />
              <p className="text-stone-500 text-sm">Be the first to share a prayer.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {prayers.map((prayer) => {
                const category = PRAYER_CATEGORIES.find((c) => c.value === prayer.category);
                return (
                  <div key={prayer.id} className="bg-white rounded-2xl p-4 shadow-warm border border-stone-100">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        {category && (
                          <span className={`text-[10px] font-bold uppercase tracking-widest ${category.color}`}>
                            {category.label}
                          </span>
                        )}
                        <p className="font-semibold text-stone-800 text-sm mt-0.5 truncate">{prayer.title}</p>
                        {prayer.body && (
                          <p className="text-stone-500 text-xs mt-1 leading-relaxed line-clamp-2">{prayer.body}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1.5">
                        <Heart size={12} className="text-rose-400" />
                        <span className="text-stone-400 text-xs">{prayer.prayed_count} Prayed</span>
                      </div>
                      <Link
                        href="/prayer-wall"
                        className="flex items-center gap-1 text-gold-600 text-xs font-semibold"
                      >
                        <HandHelping size={11} />
                        Pray
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Prayer FAB-style button */}
        <Link
          href="/prayer-wall"
          className="flex items-center gap-3 bg-gradient-sunrise p-4 rounded-3xl shadow-gold text-white"
        >
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Plus size={20} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">Share a Prayer</p>
            <p className="text-white/70 text-xs">The community is waiting to lift you up</p>
          </div>
          <ChevronRight size={18} className="text-white/70 ml-auto" />
        </Link>

        {/* Inspiration */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-stone-100 text-center">
          <Heart size={18} className="text-rose-400 mx-auto mb-2" />
          <p className="font-serif text-stone-700 text-base italic leading-relaxed">
            &ldquo;Bear one another&apos;s burdens, and so fulfill the law of Christ.&rdquo;
          </p>
          <p className="text-gold-600 text-sm font-medium mt-2">Galatians 6:2</p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
