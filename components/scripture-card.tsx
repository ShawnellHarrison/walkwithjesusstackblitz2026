'use client';

import { getDailyScripture } from '@/lib/data';
import { Sparkles } from 'lucide-react';

export function ScriptureCard() {
  const { verse, reference } = getDailyScripture();

  return (
    <div className="relative rounded-3xl overflow-hidden shadow-warm-lg">
      <img
        src="https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=800"
        alt="Sunrise landscape"
        className="w-full h-48 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2d1e0f]/90 via-[#2d1e0f]/40 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-5">
        <div className="flex items-start gap-2">
          <div className="mt-1">
            <Sparkles size={14} className="text-gold-300" />
          </div>
          <div>
            <p className="font-serif text-white text-lg leading-snug mb-1 italic">
              &ldquo;{verse}&rdquo;
            </p>
            <p className="text-gold-300 text-sm font-medium">{reference}</p>
          </div>
        </div>
      </div>
      <div className="absolute top-3 right-3">
        <span className="glass text-gold-700 text-xs font-medium px-2 py-1 rounded-full">
          Daily Verse
        </span>
      </div>
    </div>
  );
}
