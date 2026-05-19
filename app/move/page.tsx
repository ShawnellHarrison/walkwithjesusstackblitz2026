'use client';

import { useState, useEffect, useRef } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { useAuth } from '@/lib/auth-context';
import { supabase, ActivityLog } from '@/lib/supabase';
import { BottomNav } from '@/components/nav';
import { ACTIVITY_TYPES } from '@/lib/data';
import {
  Play, Pause, Square, Clock, Flame, ChevronLeft, ChevronRight,
  Calendar, Footprints, Wind, Heart, MapPin
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

type TimerState = 'idle' | 'running' | 'paused';
type ViewMode = 'day' | 'week' | 'month' | 'year';

const ENCOURAGEMENTS = [
  "Every step is an act of worship.",
  "Your body is a temple — move it with love.",
  "Breathe in grace, breathe out worry.",
  "You are stronger than you feel today.",
  "This movement is your prayer in motion.",
];

function ActivityRing({
  value,
  max,
  size = 160,
  strokeWidth = 12,
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(value / max, 1);
  const offset = circumference - progress * circumference;
  const center = size / 2;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="progress-ring">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="rgba(212,168,67,0.12)" strokeWidth={strokeWidth} />
        <circle
          cx={center} cy={center} r={radius}
          fill="none"
          stroke="url(#activityGold)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
        {/* Inner ring (calories) */}
        <circle cx={center} cy={center} r={radius - strokeWidth - 8} fill="none" stroke="rgba(232,144,58,0.15)" strokeWidth={strokeWidth - 2} />
        <circle
          cx={center} cy={center} r={radius - strokeWidth - 8}
          fill="none"
          stroke="url(#activityAmber)"
          strokeWidth={strokeWidth - 2}
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * (radius - strokeWidth - 8)}
          strokeDashoffset={2 * Math.PI * (radius - strokeWidth - 8) * (1 - Math.min(value / max, 0.7))}
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="activityGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f0a84e" />
            <stop offset="100%" stopColor="#d4a843" />
          </linearGradient>
          <linearGradient id="activityAmber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e8903a" />
            <stop offset="100%" stopColor="#ff8c42" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <Footprints size={16} className="text-gold-500 mb-1" />
        <p className="font-bold text-stone-800 text-3xl leading-none">{value > 0 ? value.toLocaleString() : '—'}</p>
        <p className="text-stone-400 text-xs mt-1">Steps</p>
        <p className="text-gold-500 text-[10px] font-medium mt-0.5">This Week</p>
      </div>
    </div>
  );
}

export default function MovePage() {
  const { user, loading } = useProtectedRoute();
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [seconds, setSeconds] = useState(0);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [encouragement, setEncouragement] = useState(ENCOURAGEMENTS[0]);
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const weeklySteps = activityLog.reduce((acc, l) => acc + (l.steps || 0), 0);
  const weeklyMiles = activityLog.reduce((acc, l) => acc + (Number(l.miles) || 0), 0);
  const weeklyCalories = activityLog.reduce((acc, l) => acc + (l.calories || 0), 0);
  const weeklyMinutes = activityLog.reduce((acc, l) => acc + (l.minutes || 0), 0);

  const getWeekLabel = () => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(start)} – ${fmt(end)}`;
  };

  useEffect(() => {
    if (user) {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', weekAgo.toISOString())
        .order('created_at', { ascending: false })
        .then(({ data }) => setActivityLog(data || []));
    }
  }, [user]);

  useEffect(() => {
    if (timerState === 'running') {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if ((s + 1) % 30 === 0) {
            setEncouragement(ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)]);
          }
          return s + 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timerState]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const handleStart = (type: string) => {
    setSelectedActivity(type);
    setTimerState('running');
    setSeconds(0);
  };

  const handleStop = async () => {
    if (!user || seconds < 5) {
      setTimerState('idle'); setSelectedActivity(null); setSeconds(0); return;
    }
    const minutes = Math.floor(seconds / 60);
    const calories = Math.round(minutes * 4);
    const { data } = await supabase.from('activity_logs').insert({
      user_id: user.id,
      activity_type: selectedActivity,
      minutes,
      calories,
    }).select().single();

    if (data) setActivityLog((prev) => [data as ActivityLog, ...prev]);
    toast.success(`${minutes} min of ${selectedActivity} logged.`);
    setTimerState('idle'); setSelectedActivity(null); setSeconds(0);
  };

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  const isActive = timerState !== 'idle';
  const activeType = ACTIVITY_TYPES.find((a) => a.value === selectedActivity);

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      {/* Header */}
      <div className="bg-[#faf7f2] px-5 pt-safe pt-5 pb-3 max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/dashboard" className="w-9 h-9 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <ChevronLeft size={18} className="text-stone-500" />
          </Link>
          <h1 className="font-serif text-xl font-bold text-stone-800 flex-1 text-center">Activity</h1>
          <button className="w-9 h-9 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <Calendar size={16} className="text-stone-500" />
          </button>
        </div>

        {/* View Mode Tabs */}
        <div className="flex bg-white rounded-2xl p-1 shadow-warm border border-stone-100 mb-4">
          {(['day', 'week', 'month', 'year'] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setViewMode(v)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-xl capitalize transition-all ${
                viewMode === v ? 'bg-gradient-sunrise text-white shadow-gold-sm' : 'text-stone-400'
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        {/* Week Navigation */}
        <div className="flex items-center justify-between mb-1">
          <button className="w-8 h-8 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <ChevronLeft size={15} className="text-stone-400" />
          </button>
          <p className="text-stone-600 text-sm font-medium">{getWeekLabel()}</p>
          <button className="w-8 h-8 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <ChevronRight size={15} className="text-stone-400" />
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-4">
        {/* Active Timer (if running) */}
        {isActive && activeType && (
          <div className="relative rounded-3xl overflow-hidden shadow-warm-lg">
            <div className="gradient-prayer p-6 text-center">
              <div className="absolute inset-0 animate-shimmer opacity-20" />
              <p className="text-gold-400 text-xs font-semibold uppercase tracking-widest mb-3 relative">
                {activeType.icon} {activeType.label} in Progress
              </p>
              <div className="w-36 h-36 rounded-full border-4 border-gold-400/30 flex items-center justify-center mx-auto mb-4 shadow-gold animate-pulse-glow relative">
                <div className="text-center">
                  <p className="text-white font-bold text-4xl font-mono">{formatTime(seconds)}</p>
                </div>
              </div>
              <p className="text-cream-100/70 text-xs italic mb-5 relative">&ldquo;{encouragement}&rdquo;</p>
              <div className="flex items-center justify-center gap-4 relative">
                <button
                  onClick={() => setTimerState(timerState === 'running' ? 'paused' : 'running')}
                  className="w-14 h-14 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-all active:scale-95"
                >
                  {timerState === 'running' ? <Pause size={20} className="text-white" /> : <Play size={20} className="text-white" />}
                </button>
                <button
                  onClick={handleStop}
                  className="w-14 h-14 rounded-full bg-rose-500/80 flex items-center justify-center hover:bg-rose-500 transition-all active:scale-95"
                >
                  <Square size={18} className="text-white fill-white" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Weekly Activity Ring */}
        <div className="bg-white rounded-3xl p-6 shadow-warm border border-stone-100">
          <div className="flex flex-col items-center mb-5">
            <ActivityRing value={weeklySteps} max={70000} />
          </div>

          {/* Weekly Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-[#faf7f2] rounded-2xl">
              <div className="flex items-center justify-center gap-1 mb-1">
                <MapPin size={11} className="text-blue-500" />
              </div>
              <p className="font-bold text-stone-800 text-base">{weeklyMiles.toFixed(1)}</p>
              <p className="text-stone-400 text-[10px] font-medium">Miles</p>
            </div>
            <div className="text-center p-3 bg-[#faf7f2] rounded-2xl">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Flame size={11} className="text-orange-500" />
              </div>
              <p className="font-bold text-stone-800 text-base">{weeklyCalories.toLocaleString()}</p>
              <p className="text-stone-400 text-[10px] font-medium">Calories</p>
            </div>
            <div className="text-center p-3 bg-[#faf7f2] rounded-2xl">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Clock size={11} className="text-teal-500" />
              </div>
              <p className="font-bold text-stone-800 text-base">{(weeklyMinutes / 60).toFixed(1)}</p>
              <p className="text-stone-400 text-[10px] font-medium">Hours</p>
            </div>
          </div>

          {/* Encouragement */}
          {activityLog.length > 0 && (
            <div className="mt-4 p-3.5 bg-gold-50 rounded-2xl border border-gold-100 flex items-start gap-2.5">
              <Heart size={14} className="text-rose-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-stone-700 text-xs font-semibold">Great job!</p>
                <p className="text-stone-500 text-xs mt-0.5 leading-relaxed">You showed up for your body and your spirit this week.</p>
              </div>
            </div>
          )}
        </div>

        {/* Start Activity */}
        {!isActive && (
          <>
            <div>
              <h2 className="font-semibold text-stone-700 text-sm mb-3">Start a session</h2>
              <div className="grid grid-cols-3 gap-2.5">
                {ACTIVITY_TYPES.map(({ value, label, icon, description }) => (
                  <button
                    key={value}
                    onClick={() => handleStart(value)}
                    className="group p-3.5 bg-white rounded-2xl shadow-warm border border-stone-100 text-left hover:shadow-warm-lg hover:border-gold-200 transition-all active:scale-95"
                  >
                    <span className="text-xl block mb-1.5">{icon}</span>
                    <p className="font-semibold text-stone-700 text-xs">{label}</p>
                    <p className="text-stone-400 text-[10px] mt-0.5 leading-tight">{description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Breathing Card */}
            <div className="bg-white rounded-3xl p-5 shadow-warm border border-stone-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Wind size={20} className="text-teal-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-stone-800 text-sm">4-7-8 Breathing</p>
                <p className="text-stone-400 text-xs mt-0.5">Calm your nervous system</p>
              </div>
              <button
                onClick={() => handleStart('breathing')}
                className="w-9 h-9 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm flex-shrink-0 hover:scale-105 active:scale-95 transition-transform"
              >
                <Play size={14} className="text-white fill-white" />
              </button>
            </div>
          </>
        )}

        {/* Recent Sessions */}
        {activityLog.length > 0 && (
          <div>
            <h2 className="font-semibold text-stone-700 text-sm mb-3">Recent Sessions</h2>
            <div className="space-y-2">
              {activityLog.slice(0, 5).map((log) => {
                const type = ACTIVITY_TYPES.find((a) => a.value === log.activity_type);
                return (
                  <div key={log.id} className="flex items-center gap-3 bg-white p-3.5 rounded-2xl shadow-warm border border-stone-100">
                    <span className="text-lg flex-shrink-0">{type?.icon || '🚶'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-stone-700 text-sm capitalize">{log.activity_type}</p>
                      <p className="text-stone-400 text-[10px]">
                        {new Date(log.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold text-stone-700 text-sm">{log.minutes}m</p>
                      <p className="text-stone-400 text-[10px]">{log.calories} cal</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
