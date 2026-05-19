'use client';

import { useState, useEffect, useRef } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { BottomNav } from '@/components/nav';
import {
  createPrivatePrayer,
  getMyPrivatePrayers,
  deletePrivatePrayer,
  uploadPrayerAudio,
  type PrivatePrayer,
  PRAYER_CATEGORIES,
} from '@/lib/prayers';
import { MOOD_OPTIONS } from '@/lib/data';
import { HandHelping, Plus, X, Lock, Globe, Mic, MicOff, Upload, Trash2, Play, Pause, Loader as Loader2, Square } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

function PrivatePrayerCard({
  prayer,
  onDelete,
}: {
  prayer: PrivatePrayer;
  onDelete: (id: string) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mood = MOOD_OPTIONS.find((m) => m.value === prayer.mood);

  const toggleAudio = () => {
    if (!prayer.audio_url) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(prayer.audio_url);
      audioRef.current.onended = () => setPlaying(false);
    }
    if (playing) { audioRef.current.pause(); } else { audioRef.current.play(); }
    setPlaying(!playing);
  };

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    try {
      await deletePrivatePrayer(prayer.id);
      onDelete(prayer.id);
      toast.success('Prayer removed.');
    } catch {
      toast.error('Failed to delete prayer.');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-warm border border-stone-100">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {mood && <span className="text-base flex-shrink-0">{mood.icon}</span>}
          <h4 className="font-semibold text-stone-800 text-sm truncate">{prayer.title}</h4>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 flex items-center gap-1">
            <Lock size={8} /> Private
          </span>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className={`p-1.5 rounded-lg transition-all ${
              confirmDelete
                ? 'bg-rose-100 text-rose-600'
                : 'text-stone-300 hover:text-rose-400 hover:bg-rose-50'
            }`}
          >
            {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
          </button>
        </div>
      </div>

      {prayer.body && (
        <p className="text-stone-500 text-xs leading-relaxed mb-2 line-clamp-3">{prayer.body}</p>
      )}

      {prayer.audio_url && (
        <button
          onClick={toggleAudio}
          className="flex items-center gap-2 text-xs text-gold-600 font-medium hover:text-gold-700 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm">
            {playing ? <Pause size={11} className="text-white fill-white" /> : <Play size={11} className="text-white fill-white ml-0.5" />}
          </div>
          {playing ? 'Pause' : 'Listen'}
        </button>
      )}

      <p className="text-stone-300 text-[10px] mt-2">
        {new Date(prayer.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
      </p>

      {confirmDelete && (
        <p className="text-rose-500 text-xs mt-2 font-medium">Tap delete again to confirm.</p>
      )}
    </div>
  );
}

function NewPrivatePrayerForm({ onCreated, onClose }: { onCreated: (p: PrivatePrayer) => void; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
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
      const prayer = await createPrivatePrayer({
        title,
        body,
        mood: mood || null,
        audio_url,
      });
      onCreated(prayer);
      toast.success('Prayer saved. He hears every word. 🙏');
      onClose();
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to save prayer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 shadow-warm-lg border border-gold-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif font-semibold text-stone-800">New Private Prayer</h3>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">
          <X size={15} className="text-stone-500" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Prayer title..."
          className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-[#faf7f2] focus:outline-none focus:ring-2 focus:ring-gold-400/40 text-stone-800 placeholder-stone-400 text-sm font-medium transition-all"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your prayer to God..."
          rows={5}
          className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-[#faf7f2] focus:outline-none focus:ring-2 focus:ring-gold-400/40 text-stone-800 placeholder-stone-400 text-sm resize-none transition-all"
        />

        {/* Mood */}
        <div>
          <label className="block text-xs font-medium text-stone-400 mb-1.5">How are you feeling?</label>
          <div className="flex flex-wrap gap-1.5">
            {MOOD_OPTIONS.map(({ value, label, icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setMood(mood === value ? '' : value)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border transition-all ${
                  mood === value
                    ? 'bg-gold-100 border-gold-400 text-gold-700'
                    : 'bg-white border-stone-200 text-stone-500 hover:border-gold-300'
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        {/* Audio */}
        <div className="p-3 bg-[#faf7f2] rounded-2xl space-y-2">
          <p className="text-xs font-medium text-stone-400">Voice Prayer (optional)</p>
          {audioPreviewUrl ? (
            <div className="space-y-2">
              <audio src={audioPreviewUrl} controls className="w-full h-8 rounded-lg" />
              <button type="button" onClick={clearAudio} className="text-xs text-rose-500 font-medium flex items-center gap-1">
                <X size={11} /> Remove
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                  recording ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse' : 'bg-white border-stone-200 text-stone-600 hover:border-gold-300'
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
              <input ref={fileInputRef} type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full btn-gold py-3.5 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {submitting ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><HandHelping size={15} /> Save Prayer</>}
        </button>
      </form>
    </div>
  );
}

export default function PrayerPage() {
  const { user, loading } = useProtectedRoute();
  const [entries, setEntries] = useState<PrivatePrayer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState(true);

  useEffect(() => {
    if (user) {
      getMyPrivatePrayers()
        .then(setEntries)
        .catch(() => toast.error('Failed to load prayers.'))
        .finally(() => setLoadingEntries(false));
    }
  }, [user]);

  const handleCreated = (prayer: PrivatePrayer) => {
    setEntries((prev) => [prayer, ...prev]);
    setShowForm(false);
  };

  const handleDeleted = (id: string) => {
    setEntries((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      <div className="bg-[#faf7f2] px-4 pt-safe pt-5 pb-3 max-w-lg mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-800">My Prayers</h1>
            <p className="text-stone-400 text-xs mt-0.5">Your private sanctuary with God</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all active:scale-95 ${
              showForm ? 'bg-stone-100 text-stone-600' : 'btn-gold shadow-gold-sm'
            }`}
          >
            {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> New</>}
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-4">
        {/* Intro card */}
        <div className="gradient-prayer rounded-3xl p-5 shadow-warm-lg">
          <div className="flex items-center gap-2 mb-2">
            <Lock size={14} className="text-gold-400" />
            <span className="text-gold-300 text-xs font-semibold uppercase tracking-widest">Private Space</span>
          </div>
          <p className="font-serif text-white text-base leading-snug mb-3">
            A place only you and God can see.
          </p>
          <Link
            href="/prayer-wall"
            className="inline-flex items-center gap-2 glass text-gold-300 text-xs font-medium px-4 py-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <Globe size={11} /> Visit Prayer Wall
          </Link>
        </div>

        {/* Form */}
        {showForm && (
          <NewPrivatePrayerForm onCreated={handleCreated} onClose={() => setShowForm(false)} />
        )}

        {/* List */}
        <div>
          <h2 className="font-semibold text-stone-600 text-sm mb-3">
            My Journal ({entries.length})
          </h2>

          {loadingEntries ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-2xl h-20 animate-pulse shadow-warm border border-stone-100" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-warm border border-stone-100">
              <HandHelping size={28} className="text-stone-300 mx-auto mb-2" />
              <p className="text-stone-500 text-sm">Your prayer journal is waiting.</p>
              <p className="text-stone-400 text-xs mt-1">Begin with a single prayer.</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 btn-gold px-5 py-2 text-sm font-semibold shadow-gold-sm"
              >
                Write a Prayer
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((prayer) => (
                <PrivatePrayerCard key={prayer.id} prayer={prayer} onDelete={handleDeleted} />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
