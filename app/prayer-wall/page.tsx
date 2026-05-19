'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { BottomNav } from '@/components/nav';
import {
  getSharedPrayers,
  createSharedPrayer,
  markPrayerAsPrayed,
  createEncouragement,
  reportPrayer,
  recordPrayerListen,
  uploadPrayerAudio,
  PRESET_ENCOURAGEMENTS,
  PRAYER_CATEGORIES,
  type SharedPrayerFull,
} from '@/lib/prayers';
import { HandHelping, Plus, X, Heart, Play, Pause, Send, Users, EyeOff, Mic, MicOff, Loader as Loader2, Flag, ChevronDown, Check, Upload, Square } from 'lucide-react';
import { toast } from 'sonner';

// ─── Audio Player Component ───────────────────────────────────────────────────

function AudioPlayer({ src, prayerId }: { src: string; prayerId: string }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [listened, setListened] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;

    audio.addEventListener('timeupdate', () => {
      if (audio.duration) setProgress(audio.currentTime / audio.duration);
    });
    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration));
    audio.addEventListener('ended', () => {
      setPlaying(false);
      setProgress(0);
    });

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, [src]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      await audio.play();
      if (!listened) {
        setListened(true);
        recordPrayerListen(prayerId).catch(() => {});
      }
    }
    setPlaying(!playing);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * duration;
    setProgress(pct);
  };

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  return (
    <div className="flex items-center gap-3 p-3 bg-[#f5f0e8] rounded-2xl mb-3">
      <button
        onClick={toggle}
        className="w-9 h-9 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm flex-shrink-0 hover:scale-105 active:scale-95 transition-transform"
      >
        {playing ? (
          <Pause size={14} className="text-white fill-white" />
        ) : (
          <Play size={14} className="text-white fill-white ml-0.5" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-stone-500 text-[10px] font-medium mb-1.5">Audio Prayer</p>
        <div
          className="h-1.5 bg-stone-200 rounded-full cursor-pointer overflow-hidden"
          onClick={seek}
        >
          <div
            className="h-full bg-gradient-sunrise rounded-full transition-all duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
      {duration > 0 && (
        <span className="text-stone-400 text-[10px] flex-shrink-0">
          {fmt(progress * duration)}/{fmt(duration)}
        </span>
      )}
    </div>
  );
}

// ─── Prayer Card Component ────────────────────────────────────────────────────

function PrayerCard({
  prayer,
  onPrayed,
}: {
  prayer: SharedPrayerFull;
  onPrayed: (id: string, newCount: number) => void;
}) {
  const [hasPrayed, setHasPrayed] = useState(prayer.has_prayed ?? false);
  const [prayedCount, setPrayedCount] = useState(prayer.prayed_count);
  const [showEncourage, setShowEncourage] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [sending, setSending] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [sentMsg, setSentMsg] = useState<string | null>(null);

  const category = PRAYER_CATEGORIES.find((c) => c.value === prayer.category);
  const displayName =
    prayer.is_anonymous
      ? 'Anonymous'
      : prayer.profiles?.display_name || 'A Grace Member';

  const CATEGORY_COLORS: Record<string, string> = {
    healing: 'text-rose-500', anxiety: 'text-sky-500', gratitude: 'text-amber-600',
    family: 'text-emerald-600', grief: 'text-slate-500', strength: 'text-orange-600',
    guidance: 'text-teal-600', purpose: 'text-yellow-600', general: 'text-stone-500', other: 'text-stone-500',
  };

  const handlePray = async () => {
    if (hasPrayed) return;
    try {
      const newCount = await markPrayerAsPrayed(prayer.id);
      setHasPrayed(true);
      setPrayedCount(newCount);
      onPrayed(prayer.id, newCount);
      toast.success('Your prayer was lifted up. 🙏');
    } catch {
      toast.error('Could not record prayer.');
    }
  };

  const handleEncourage = async (msg: string) => {
    setSending(true);
    try {
      await createEncouragement(prayer.id, msg);
      setSentMsg(msg);
      toast.success('Encouragement sent.');
      setTimeout(() => { setShowEncourage(false); setSentMsg(null); }, 1500);
    } catch {
      toast.error('Could not send encouragement.');
    } finally {
      setSending(false);
    }
  };

  const handleReport = async () => {
    if (!reportReason.trim()) { toast.error('Please select a reason.'); return; }
    setReporting(true);
    try {
      await reportPrayer(prayer.id, reportReason);
      toast.success('Reported. Our team will review this prayer.');
      setShowReport(false);
    } catch {
      toast.error('Could not submit report.');
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-warm border border-stone-100 overflow-hidden">
      <div className="h-0.5 w-full bg-gradient-sunrise opacity-60" />
      <div className="p-5">
        {/* Category + Date */}
        <div className="flex items-start justify-between mb-2">
          <span className={`text-[10px] font-bold uppercase tracking-widest ${CATEGORY_COLORS[prayer.category] ?? 'text-stone-400'}`}>
            {category?.label ?? prayer.category}
          </span>
          <span className="text-stone-400 text-[10px]">
            {new Date(prayer.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>

        {/* Title */}
        <h4 className="font-serif font-semibold text-stone-800 text-base leading-snug mb-2">{prayer.title}</h4>

        {/* Body */}
        {prayer.body && (
          <p className="text-stone-500 text-sm leading-relaxed mb-3 line-clamp-4">{prayer.body}</p>
        )}

        {/* Audio Player */}
        {prayer.audio_url && (
          <AudioPlayer src={prayer.audio_url} prayerId={prayer.id} />
        )}

        {/* Attribution */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-gold-100 flex items-center justify-center flex-shrink-0">
            {prayer.is_anonymous ? (
              <EyeOff size={10} className="text-gold-600" />
            ) : (
              <span className="text-gold-700 text-[10px] font-bold">
                {displayName[0]?.toUpperCase()}
              </span>
            )}
          </div>
          <span className="text-stone-400 text-xs">{displayName}</span>
        </div>

        {/* Action Row */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handlePray}
            disabled={hasPrayed}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all active:scale-95 ${
              hasPrayed
                ? 'bg-gold-100 border-gold-300 text-gold-700 cursor-default'
                : 'bg-white border-stone-200 text-stone-600 hover:border-gold-300 hover:bg-gold-50'
            }`}
          >
            {hasPrayed ? <Check size={12} /> : <HandHelping size={12} />}
            {hasPrayed ? 'Prayed' : 'I Prayed'}
            {prayedCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${hasPrayed ? 'bg-gold-200 text-gold-800' : 'bg-stone-100 text-stone-500'}`}>
                {prayedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { setShowEncourage(!showEncourage); setShowReport(false); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-stone-200 bg-white text-stone-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-95"
          >
            <Heart size={12} />
            Encourage
          </button>

          <button
            onClick={() => { setShowReport(!showReport); setShowEncourage(false); }}
            className="ml-auto flex items-center gap-1 px-2 py-1.5 rounded-full text-[10px] text-stone-300 hover:text-rose-400 transition-colors"
          >
            <Flag size={11} />
            Report
          </button>
        </div>

        {/* Encouragement Picker */}
        {showEncourage && (
          <div className="mt-3 p-3 bg-[#faf7f2] rounded-2xl space-y-2">
            <p className="text-stone-500 text-[10px] font-medium mb-2">Choose an encouragement</p>
            {PRESET_ENCOURAGEMENTS.map((msg) => (
              <button
                key={msg}
                onClick={() => handleEncourage(msg)}
                disabled={sending}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm border transition-all active:scale-95 ${
                  sentMsg === msg
                    ? 'bg-gold-100 border-gold-300 text-gold-700 font-medium'
                    : 'bg-white border-stone-100 text-stone-700 hover:border-gold-300 hover:bg-gold-50'
                } disabled:opacity-60`}
              >
                {sending && sentMsg === null ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={12} className="animate-spin" /> Sending...
                  </span>
                ) : msg}
              </button>
            ))}
          </div>
        )}

        {/* Report Form */}
        {showReport && (
          <div className="mt-3 p-3 bg-[#faf7f2] rounded-2xl space-y-2">
            <p className="text-stone-500 text-[10px] font-medium mb-2">Why are you reporting this?</p>
            {['Inappropriate content', 'Spam', 'Harmful or dangerous', 'Other'].map((r) => (
              <button
                key={r}
                onClick={() => setReportReason(r)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs border transition-all ${
                  reportReason === r
                    ? 'bg-rose-50 border-rose-300 text-rose-700 font-medium'
                    : 'bg-white border-stone-100 text-stone-600 hover:border-stone-300'
                }`}
              >
                {r}
              </button>
            ))}
            <button
              onClick={handleReport}
              disabled={reporting || !reportReason}
              className="w-full mt-1 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold disabled:opacity-50 active:scale-95 transition-all"
            >
              {reporting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── New Prayer Form ──────────────────────────────────────────────────────────

function NewPrayerForm({ onCreated, onClose }: { onCreated: (p: SharedPrayerFull) => void; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('general');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], `prayer-${Date.now()}.webm`, { type: 'audio/webm' });
        setAudioFile(file);
        setAudioPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      setMediaRecorder(mr);
      setRecording(true);
    } catch {
      toast.error('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    mediaRecorder?.stop();
    setRecording(false);
    setMediaRecorder(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) { toast.error('File too large. Max 50MB.'); return; }
    setAudioFile(file);
    setAudioPreviewUrl(URL.createObjectURL(file));
  };

  const clearAudio = () => {
    setAudioFile(null);
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error('Please add a prayer title.'); return; }
    setSubmitting(true);
    try {
      let audio_url: string | null = null;
      if (audioFile) {
        audio_url = await uploadPrayerAudio(audioFile);
      }
      const prayer = await createSharedPrayer({ title, body, category, is_anonymous: isAnonymous, audio_url });
      onCreated(prayer);
      toast.success('Your prayer has been shared. The community is with you. 🙏');
      onClose();
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to share prayer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 shadow-warm-lg border border-gold-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-semibold text-stone-800">Share with Community</h3>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center hover:bg-stone-200 transition-colors">
          <X size={15} className="text-stone-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Prayer title..."
          maxLength={120}
          className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-[#faf7f2] focus:outline-none focus:ring-2 focus:ring-gold-400/40 focus:border-gold-300 text-stone-800 placeholder-stone-400 text-sm font-medium transition-all"
        />

        {/* Body */}
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share your heart with the community (optional)..."
          rows={4}
          className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-[#faf7f2] focus:outline-none focus:ring-2 focus:ring-gold-400/40 focus:border-gold-300 text-stone-800 placeholder-stone-400 text-sm resize-none transition-all"
        />

        {/* Category */}
        <div>
          <label className="block text-xs font-medium text-stone-400 mb-1.5">Category</label>
          <div className="flex flex-wrap gap-1.5">
            {PRAYER_CATEGORIES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setCategory(value)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  category === value
                    ? 'bg-gold-100 border-gold-400 text-gold-700'
                    : 'bg-white border-stone-200 text-stone-500 hover:border-gold-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Section */}
        <div className="p-3 bg-[#faf7f2] rounded-2xl space-y-2">
          <p className="text-xs font-medium text-stone-500">Audio Prayer (optional)</p>

          {audioPreviewUrl ? (
            <div className="space-y-2">
              <audio src={audioPreviewUrl} controls className="w-full h-8 rounded-lg" />
              <button type="button" onClick={clearAudio} className="text-xs text-rose-500 font-medium flex items-center gap-1">
                <X size={11} /> Remove audio
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                  recording
                    ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                    : 'bg-white border-stone-200 text-stone-600 hover:border-gold-300'
                }`}
              >
                {recording ? <><Square size={11} className="fill-rose-500" /> Stop</> : <><Mic size={11} /> Record</>}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-stone-200 bg-white text-stone-600 hover:border-gold-300 transition-all active:scale-95"
              >
                <Upload size={11} /> Upload
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          )}
        </div>

        {/* Anonymous Toggle */}
        <button
          type="button"
          onClick={() => setIsAnonymous(!isAnonymous)}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all w-full ${
            isAnonymous
              ? 'bg-stone-50 border-stone-200 text-stone-600'
              : 'bg-gold-50 border-gold-200 text-gold-700'
          }`}
        >
          <EyeOff size={13} />
          {isAnonymous ? 'Posting anonymously — tap to show your name' : 'Posting with your name — tap to post anonymously'}
        </button>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full btn-gold py-3.5 font-semibold flex items-center justify-center gap-2 disabled:opacity-60 mt-1"
        >
          {submitting ? <><Loader2 size={15} className="animate-spin" /> Sharing...</> : <><HandHelping size={15} /> Share Prayer</>}
        </button>
      </form>
    </div>
  );
}

// ─── Prayer Wall Page ─────────────────────────────────────────────────────────

export default function PrayerWallPage() {
  const { user, loading } = useProtectedRoute();
  const [prayers, setPrayers] = useState<SharedPrayerFull[]>([]);
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [loadingPrayers, setLoadingPrayers] = useState(true);

  const fetchPrayers = useCallback(async () => {
    setLoadingPrayers(true);
    try {
      const data = await getSharedPrayers(filter);
      setPrayers(data);
    } catch {
      toast.error('Failed to load prayers.');
    } finally {
      setLoadingPrayers(false);
    }
  }, [filter]);

  useEffect(() => {
    if (user) fetchPrayers();
  }, [user, fetchPrayers]);

  const handleCreated = (prayer: SharedPrayerFull) => {
    setPrayers((prev) => [{ ...prayer, has_prayed: false }, ...prev]);
    setShowForm(false);
  };

  const handlePrayed = (id: string, newCount: number) => {
    setPrayers((prev) =>
      prev.map((p) => p.id === id ? { ...p, prayed_count: newCount, has_prayed: true } : p)
    );
  };

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      {/* Header */}
      <div className="bg-[#faf7f2] px-4 pt-safe pt-5 pb-3 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-800">Prayer Wall</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Users size={11} className="text-gold-500" />
              <span className="text-gold-600 text-xs font-medium">{prayers.length} prayers this week</span>
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all active:scale-95 ${
              showForm ? 'bg-stone-100 text-stone-600' : 'btn-gold shadow-gold-sm'
            }`}
          >
            {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Share</>}
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-4">
        {/* New Prayer Form */}
        {showForm && (
          <NewPrayerForm onCreated={handleCreated} onClose={() => setShowForm(false)} />
        )}

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
          {[{ value: 'all', label: 'All' }, ...PRAYER_CATEGORIES].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border flex-shrink-0 transition-all active:scale-95 ${
                filter === value
                  ? 'bg-gradient-sunrise border-transparent text-white shadow-gold-sm'
                  : 'bg-white border-stone-200 text-stone-500 hover:border-gold-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Prayer Cards */}
        {loadingPrayers ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl h-44 shadow-warm border border-stone-100 animate-pulse" />
            ))}
          </div>
        ) : prayers.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center shadow-warm border border-stone-100">
            <HandHelping size={32} className="text-stone-300 mx-auto mb-3" />
            <p className="text-stone-500 text-sm font-medium">No prayers in this category yet.</p>
            <p className="text-stone-400 text-xs mt-1">Be the first to share.</p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 btn-gold px-5 py-2 text-sm font-semibold shadow-gold-sm"
            >
              Share a Prayer
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {prayers.map((prayer) => (
              <PrayerCard
                key={prayer.id}
                prayer={prayer}
                onPrayed={handlePrayed}
              />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
