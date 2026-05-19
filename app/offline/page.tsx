'use client';

import Link from 'next/link';
import { WifiOff, HandHelping, BookOpen, Heart } from 'lucide-react';

const OFFLINE_SCRIPTURES = [
  { verse: "I can do all things through Christ who strengthens me.", reference: "Philippians 4:13" },
  { verse: "Be still, and know that I am God.", reference: "Psalm 46:10" },
  { verse: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" },
  { verse: "Come to me, all you who are weary, and I will give you rest.", reference: "Matthew 11:28" },
  { verse: "He gives strength to the weary.", reference: "Isaiah 40:29" },
];

const BREATHING_STEPS = [
  { label: "Inhale", duration: 4, color: "bg-teal-100 text-teal-700" },
  { label: "Hold", duration: 7, color: "bg-gold-100 text-gold-700" },
  { label: "Exhale", duration: 8, color: "bg-sage-100 text-sage-700" },
];

export default function OfflinePage() {
  const scripture = OFFLINE_SCRIPTURES[new Date().getDate() % OFFLINE_SCRIPTURES.length];

  return (
    <main className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <WifiOff size={28} className="text-stone-400" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-800 mb-2">You&apos;re offline</h1>
          <p className="text-stone-500 text-sm leading-relaxed">
            No connection needed for grace. Here is something for your spirit right now.
          </p>
        </div>

        {/* Offline Scripture */}
        <div className="bg-white rounded-3xl p-6 shadow-warm border border-gold-100/50 text-center">
          <div className="w-10 h-10 bg-gold-100 rounded-xl flex items-center justify-center mx-auto mb-3">
            <BookOpen size={18} className="text-gold-600" />
          </div>
          <p className="font-serif text-stone-800 text-xl italic leading-relaxed mb-2">
            &ldquo;{scripture.verse}&rdquo;
          </p>
          <p className="text-gold-600 text-sm font-medium">{scripture.reference}</p>
        </div>

        {/* Breathing Guide */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <div className="flex items-center gap-2 mb-4">
            <Heart size={14} className="text-rose-400" />
            <h3 className="font-semibold text-stone-700 text-sm">4-7-8 Breathing</h3>
          </div>
          <p className="text-stone-500 text-xs mb-4 leading-relaxed">
            A breath prayer for calm. Repeat this cycle 3 times.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {BREATHING_STEPS.map(({ label, duration, color }) => (
              <div key={label} className={`${color} rounded-2xl p-3 text-center`}>
                <p className="font-bold text-2xl">{duration}</p>
                <p className="text-xs font-medium mt-0.5">{label}</p>
                <p className="text-[10px] opacity-70 mt-0.5">seconds</p>
              </div>
            ))}
          </div>
        </div>

        {/* A prayer */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <div className="flex items-center gap-2 mb-3">
            <HandHelping size={14} className="text-gold-500" />
            <h3 className="font-semibold text-stone-700 text-sm">A prayer for now</h3>
          </div>
          <p className="text-stone-600 text-sm leading-relaxed italic">
            &ldquo;Lord, in this moment of quiet, remind me that You are near. I don&apos;t need a signal to feel Your presence. You are here with me now. Amen.&rdquo;
          </p>
        </div>

        {/* Retry */}
        <Link
          href="/dashboard"
          className="block w-full btn-gold py-4 text-center font-semibold shadow-gold"
        >
          Try Reconnecting
        </Link>

        <p className="text-center text-xs text-stone-400">
          When you&apos;re back online, your data will sync automatically.
        </p>
      </div>
    </main>
  );
}
