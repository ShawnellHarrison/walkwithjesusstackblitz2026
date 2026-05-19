'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { BottomNav, TopNav } from '@/components/nav';
import { getDailyScripture, getGreeting, MOOD_OPTIONS, MOOD_RESPONSES } from '@/lib/data';
import {
  Bell, ArrowRight, Heart, Sparkles, ChevronRight,
  MapPin, Flame, Clock, PersonStanding
} from 'lucide-react';

function CircularProgress({
  value,
  max,
  size = 120,
  strokeWidth = 10,
  label,
  sublabel,
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  label: string;
  sublabel: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(value / max, 1);
  const offset = circumference - progress * circumference;
  const center = size / 2;

  return (
    <div className="relative flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="progress-ring">
        {/* Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(212,168,67,0.15)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="url(#goldGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff8c42" />
            <stop offset="100%" stopColor="#d4a843" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <PersonStanding size={18} className="text-gold-500 mb-0.5" />
        <p className="font-bold text-stone-800 text-xl leading-none">{label}</p>
        <p className="text-stone-400 text-[10px] mt-0.5">{sublabel}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, loading } = useProtectedRoute();
  const { profile } = useAuth();
  const [mood, setMood] = useState<string | null>(null);
  const [showMoodResponse, setShowMoodResponse] = useState(false);
  const [recentActivity, setRecentActivity] = useState<any | null>(null);
  const scripture = getDailyScripture();
  const greeting = getGreeting();
  const timeOfDay = new Date().getHours() < 17 ? 'Morning' : 'Evening';

  useEffect(() => {
    if (user) {
      supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
        .then(({ data }) => setRecentActivity(data));
    }
  }, [user]);

  const handleMoodSelect = async (selectedMood: string) => {
    setMood(selectedMood);
    setShowMoodResponse(true);
    if (user) {
      await supabase.from('reflection_entries').insert({
        user_id: user.id,
        mood: selectedMood,
      });
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
      </div>
    );
  }

  const firstName = profile?.display_name?.split(' ')[0] || 'Friend';
  const moodResponse = mood ? MOOD_RESPONSES[mood] : null;
  const steps = recentActivity?.steps || 0;
  const minutes = recentActivity?.minutes || 0;
  const calories = recentActivity?.calories || 0;
  const miles = recentActivity?.miles || 0;

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      {/* Top bar */}
      <div className="bg-[#faf7f2] px-5 pt-safe pt-4 pb-2">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold text-sm">
                  {(profile?.display_name?.[0] || user.email?.[0] || 'G').toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className="text-stone-400 text-xs font-medium">{greeting},</p>
              <div className="flex items-center gap-1.5">
                <h1 className="font-serif text-xl font-bold text-stone-800">{firstName}</h1>
                <Heart size={14} className="text-gold-500 fill-gold-500" />
              </div>
            </div>
          </div>
          <button className="w-9 h-9 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <Bell size={16} className="text-stone-500" />
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-4 py-3">
        {/* Scripture Card */}
        <div className="relative rounded-3xl overflow-hidden shadow-warm-lg">
          <img
            src="https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=800"
            alt="Sunrise"
            className="w-full h-52 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a0e05]/85 via-[#2d1e0f]/50 to-[#2d1e0f]/10" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 pb-6">
            <p className="font-serif text-white text-2xl font-semibold leading-snug mb-2">
              &ldquo;{scripture.verse}&rdquo;
            </p>
            <p className="text-gold-300 text-sm font-medium">&ndash; {scripture.reference}</p>
          </div>
        </div>

        {/* Mood Check-In */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-stone-100">
          {!showMoodResponse ? (
            <>
              <p className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2">
                <Heart size={14} className="text-rose-400" />
                How are you feeling today?
              </p>
              <div className="grid grid-cols-4 gap-2">
                {MOOD_OPTIONS.map(({ value, label, icon }) => (
                  <button
                    key={value}
                    onClick={() => handleMoodSelect(value)}
                    className="flex flex-col items-center gap-1 p-2.5 rounded-2xl border border-stone-100 hover:border-gold-300 hover:bg-gold-50/50 transition-all active:scale-95"
                  >
                    <span className="text-xl">{icon}</span>
                    <span className="text-[10px] font-medium text-stone-500 leading-tight text-center">{label}</span>
                  </button>
                ))}
              </div>
            </>
          ) : moodResponse ? (
            <div>
              <p className="text-stone-500 text-xs mb-2">Your verse for this moment</p>
              <div className="p-3.5 bg-gold-50 rounded-2xl border border-gold-100 mb-3">
                <p className="font-serif text-stone-700 italic text-sm mb-1">&ldquo;{moodResponse.verse}&rdquo;</p>
                <p className="text-gold-600 text-xs font-medium">{moodResponse.reference}</p>
              </div>
              <p className="text-stone-600 text-sm leading-relaxed">{moodResponse.encouragement}</p>
              <button onClick={() => { setMood(null); setShowMoodResponse(false); }} className="mt-3 text-gold-500 text-xs font-medium hover:underline">
                Check in again
              </button>
            </div>
          ) : null}
        </div>

        {/* Today's Journey */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-semibold text-stone-700 text-base">Today&apos;s Journey</h2>
            <Link href="/move" className="flex items-center gap-0.5 text-stone-400 text-xs font-medium hover:text-gold-600 transition-colors">
              View All <ChevronRight size={13} />
            </Link>
          </div>
          <div className="bg-white rounded-3xl p-5 shadow-warm border border-stone-100">
            <div className="flex items-center gap-5">
              {/* Circular Step Ring */}
              <CircularProgress
                value={steps}
                max={10000}
                size={118}
                strokeWidth={9}
                label={steps > 0 ? steps.toLocaleString() : '—'}
                sublabel="Steps"
              />
              {/* Stats */}
              <div className="flex-1 space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <MapPin size={13} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="font-bold text-stone-800 text-sm leading-none">{miles > 0 ? miles.toFixed(1) : '—'} mi</p>
                    <p className="text-stone-400 text-[10px] mt-0.5">Distance</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0">
                    <Flame size={13} className="text-orange-500" />
                  </div>
                  <div>
                    <p className="font-bold text-stone-800 text-sm leading-none">{calories > 0 ? calories : '—'}</p>
                    <p className="text-stone-400 text-[10px] mt-0.5">Calories</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
                    <Clock size={13} className="text-teal-500" />
                  </div>
                  <div>
                    <p className="font-bold text-stone-800 text-sm leading-none">{minutes > 0 ? minutes : '—'} min</p>
                    <p className="text-stone-400 text-[10px] mt-0.5">Active Time</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Evening/Morning Prayer Card */}
        <Link href="/prayer-wall" className="block relative rounded-3xl overflow-hidden shadow-warm-lg group">
          <img
            src="https://images.pexels.com/photos/1547813/pexels-photo-1547813.jpeg?auto=compress&cs=tinysrgb&w=800"
            alt="Prayer"
            className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a0e05]/90 via-[#2a1a0a]/60 to-transparent" />
          <div className="absolute inset-0 p-5 flex flex-col justify-end">
            <span className="text-gold-300 text-xs font-semibold uppercase tracking-widest mb-1.5">
              {timeOfDay} Prayer
            </span>
            <p className="font-serif text-white text-xl font-semibold leading-snug mb-3">
              Thank You, Lord, for<br />carrying me through<br />this day.
            </p>
            <span className="inline-flex items-center gap-1.5 text-gold-300 text-sm font-medium">
              Let&apos;s Pray <ArrowRight size={14} />
            </span>
          </div>
        </Link>

        {/* Daily Inspiration */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-semibold text-stone-700 text-base">Daily Inspiration</h2>
            <Link href="/reflect" className="flex items-center gap-0.5 text-stone-400 text-xs font-medium hover:text-gold-600 transition-colors">
              View All <ChevronRight size={13} />
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            {[
              {
                href: '/move',
                img: 'https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=400',
                tag: 'Movement',
                title: 'Start Moving',
                sub: 'Walk with intention',
              },
              {
                href: '/reflect',
                img: 'https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=400',
                tag: 'Reflect',
                title: 'Still your mind',
                sub: 'Find His voice',
              },
              {
                href: '/prayer',
                img: 'https://images.pexels.com/photos/235621/pexels-photo-235621.jpeg?auto=compress&cs=tinysrgb&w=400',
                tag: 'Prayer',
                title: 'Come as you are',
                sub: 'He hears you',
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex-shrink-0 w-40 relative rounded-2xl overflow-hidden shadow-warm group"
              >
                <img src={item.img} alt={item.title} className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a0e05]/80 to-transparent" />
                <div className="absolute inset-0 p-3 flex flex-col justify-end">
                  <span className="text-gold-300 text-[9px] font-semibold uppercase tracking-wider">{item.tag}</span>
                  <p className="text-white text-xs font-semibold leading-tight">{item.title}</p>
                  <p className="text-white/60 text-[9px] mt-0.5">{item.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Community Pulse */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-stone-100">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img src="https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=60" alt="" className="w-10 h-10 rounded-full object-cover" />
              <img src="https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=60" alt="" className="w-10 h-10 rounded-full object-cover absolute -right-3 top-0 border-2 border-white" />
              <img src="https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=60" alt="" className="w-10 h-10 rounded-full object-cover absolute -right-6 top-0 border-2 border-white" />
            </div>
            <div className="flex-1 pl-7">
              <p className="font-semibold text-stone-800 text-sm">You&apos;re not alone.</p>
              <p className="text-stone-500 text-xs">5,218 people are walking with faith today.</p>
            </div>
            <Link href="/community" className="btn-gold px-3 py-1.5 text-xs font-semibold flex-shrink-0">
              Join
            </Link>
          </div>
        </div>

        {/* Grace Plus Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-warm-lg mb-2">
          <div className="gradient-prayer p-5">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-2 right-4 w-20 h-20 rounded-full bg-gold-400/20 blur-xl" />
              <div className="absolute bottom-2 left-4 w-16 h-16 rounded-full bg-gold-300/20 blur-xl" />
            </div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Sparkles size={12} className="text-gold-400" />
                  <span className="badge-premium">Grace Plus</span>
                </div>
                <p className="font-serif text-white font-semibold text-lg leading-snug">Deepen your practice</p>
                <p className="text-cream-200/70 text-xs mt-0.5">Audio prayers, guided walks & more</p>
              </div>
              <Link href="/premium" className="flex-shrink-0 btn-gold px-4 py-2.5 text-xs font-bold shadow-gold">
                $2.75/mo
              </Link>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
