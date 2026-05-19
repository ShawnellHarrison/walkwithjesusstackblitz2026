'use client';

import { useState, useEffect } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { useAuth } from '@/lib/auth-context';
import { supabase, ReflectionEntry } from '@/lib/supabase';
import { BottomNav, TopNav } from '@/components/nav';
import { MOOD_OPTIONS, MOOD_RESPONSES, getDailyScripture } from '@/lib/data';
import { BookOpen, Plus, Feather, Heart, Sparkles, ChevronDown, X } from 'lucide-react';
import { toast } from 'sonner';

export default function ReflectPage() {
  const { user, loading } = useProtectedRoute();
  const [entries, setEntries] = useState<ReflectionEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [mood, setMood] = useState('');
  const [reflection, setReflection] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const scripture = getDailyScripture();

  const REFLECTION_PROMPTS = [
    "Where did you see God's grace today?",
    "What is weighing on your heart right now?",
    "What are you grateful for in this moment?",
    "Where do you feel called to grow?",
    "What does your spirit need today?",
    "How has God shown up for you recently?",
  ];
  const [prompt] = useState(REFLECTION_PROMPTS[Math.floor(Math.random() * REFLECTION_PROMPTS.length)]);

  useEffect(() => {
    if (user) {
      supabase
        .from('reflection_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20)
        .then(({ data }) => setEntries(data || []));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflection.trim()) {
      toast.error('Please write a reflection before saving.');
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase
      .from('reflection_entries')
      .insert({
        user_id: user!.id,
        mood: mood || null,
        reflection: reflection.trim(),
        scripture: scripture.reference,
        gratitude: gratitude.trim() || null,
      })
      .select()
      .single();

    if (error) {
      toast.error('Failed to save reflection.');
    } else {
      setEntries((prev) => [data as ReflectionEntry, ...prev]);
      toast.success('Reflection saved. His grace is sufficient.');
      setShowForm(false);
      setMood('');
      setReflection('');
      setGratitude('');
    }
    setSubmitting(false);
  };

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      <TopNav title="Reflect" />

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Scripture */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-gold-500" />
            <span className="text-gold-600 text-xs font-semibold uppercase tracking-widest">Today&apos;s Word</span>
          </div>
          <p className="font-serif text-stone-800 text-lg italic leading-relaxed">&ldquo;{scripture.verse}&rdquo;</p>
          <p className="text-gold-600 text-sm font-medium mt-2">{scripture.reference}</p>
        </div>

        {/* New Reflection Button */}
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full flex items-center gap-3 p-4 bg-white rounded-2xl shadow-warm border border-gold-100/50 hover:shadow-warm-lg hover:-translate-y-0.5 transition-all group"
          >
            <div className="w-10 h-10 bg-gradient-sunrise rounded-xl flex items-center justify-center shadow-gold-sm group-hover:scale-110 transition-transform">
              <Plus size={18} className="text-white" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-stone-800">New Reflection</p>
              <p className="text-stone-400 text-xs">{prompt}</p>
            </div>
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 shadow-warm-lg border border-gold-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-semibold text-stone-800">New Reflection</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-600">
                <X size={18} />
              </button>
            </div>

            {/* Mood */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-600 mb-2">How are you feeling?</label>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map(({ value, label, icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMood(mood === value ? '' : value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      mood === value
                        ? 'bg-gold-100 border-gold-400 text-gold-700'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-gold-300'
                    }`}
                  >
                    <span>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reflection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-600 mb-2">
                <Feather size={13} className="inline mr-1" />
                Your reflection
              </label>
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder={prompt}
                rows={4}
                className="w-full px-4 py-3 rounded-2xl border border-gold-200 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 text-stone-800 placeholder-stone-400 resize-none text-sm transition-all"
              />
            </div>

            {/* Gratitude */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-stone-600 mb-2">
                <Heart size={13} className="inline mr-1 text-rose-400" />
                Gratitude (optional)
              </label>
              <input
                type="text"
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="I am grateful for..."
                className="w-full px-4 py-3 rounded-2xl border border-gold-200 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 text-stone-800 placeholder-stone-400 text-sm transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-gold py-3 font-semibold disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Reflection'}
            </button>
          </form>
        )}

        {/* Past Reflections */}
        <div>
          <h2 className="font-semibold text-stone-700 mb-3 flex items-center gap-2">
            <BookOpen size={15} className="text-sage-500" />
            Your Journal
          </h2>
          {entries.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-warm border border-gold-100/50">
              <BookOpen size={32} className="text-stone-300 mx-auto mb-3" />
              <p className="text-stone-500 text-sm">Your journal is waiting.</p>
              <p className="text-stone-400 text-xs mt-1">Begin with a single reflection.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => {
                const moodData = MOOD_OPTIONS.find((m) => m.value === entry.mood);
                return (
                  <div key={entry.id} className="bg-white rounded-2xl p-4 shadow-warm border border-gold-100/50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {moodData && (
                          <span className="text-base">{moodData.icon}</span>
                        )}
                        <span className="text-stone-500 text-xs">
                          {new Date(entry.created_at).toLocaleDateString('en-US', {
                            month: 'long', day: 'numeric', year: 'numeric'
                          })}
                        </span>
                      </div>
                      {entry.scripture && (
                        <span className="text-gold-500 text-xs font-medium">{entry.scripture}</span>
                      )}
                    </div>
                    {entry.reflection && (
                      <p className="text-stone-700 text-sm leading-relaxed line-clamp-3">{entry.reflection}</p>
                    )}
                    {entry.gratitude && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <Heart size={11} className="text-rose-400 flex-shrink-0" />
                        <p className="text-rose-600 text-xs italic">{entry.gratitude}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
