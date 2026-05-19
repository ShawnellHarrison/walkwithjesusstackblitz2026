'use client';

import { useProtectedRoute } from '@/hooks/use-protected-route';
import { BottomNav, TopNav } from '@/components/nav';
import Link from 'next/link';
import { Search, Sparkles } from 'lucide-react';

const FOCUS_AREAS = [
  {
    title: 'Find Peace',
    subtitle: 'Calm your mind',
    href: '/reflect',
    img: 'https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=400',
    gradient: 'from-sky-900/70',
  },
  {
    title: 'Strength',
    subtitle: 'Build your body',
    href: '/move',
    img: 'https://images.pexels.com/photos/1547813/pexels-photo-1547813.jpeg?auto=compress&cs=tinysrgb&w=400',
    gradient: 'from-stone-900/70',
  },
  {
    title: 'Faith',
    subtitle: 'Grow spiritually',
    href: '/prayer',
    img: 'https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=400',
    gradient: 'from-amber-900/70',
  },
  {
    title: 'Gratitude',
    subtitle: 'Cultivate thankfulness',
    href: '/reflect',
    img: 'https://images.pexels.com/photos/235621/pexels-photo-235621.jpeg?auto=compress&cs=tinysrgb&w=400',
    gradient: 'from-emerald-900/60',
  },
  {
    title: 'Healing',
    subtitle: 'Rest and recover',
    href: '/prayer-wall',
    img: 'https://images.pexels.com/photos/2253879/pexels-photo-2253879.jpeg?auto=compress&cs=tinysrgb&w=400',
    gradient: 'from-rose-900/60',
  },
  {
    title: 'Purpose',
    subtitle: 'Live with meaning',
    href: '/reflect',
    img: 'https://images.pexels.com/photos/1624496/pexels-photo-1624496.jpeg?auto=compress&cs=tinysrgb&w=400',
    gradient: 'from-teal-900/60',
  },
];

const COLLECTIONS = [
  {
    title: 'Morning Devotions',
    count: '7 sessions',
    href: '/reflect',
    img: 'https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=600',
    tag: 'Featured',
  },
  {
    title: 'Prayer Walks',
    count: '5 routes',
    href: '/move',
    img: 'https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=600',
    tag: 'Grace Plus',
    premium: true,
  },
  {
    title: 'Anxiety Relief',
    count: '4 practices',
    href: '/reflect',
    img: 'https://images.pexels.com/photos/1547813/pexels-photo-1547813.jpeg?auto=compress&cs=tinysrgb&w=600',
    tag: 'Popular',
  },
];

export default function ExplorePage() {
  const { user, loading } = useProtectedRoute();

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      <div className="bg-[#faf7f2] px-5 pt-safe pt-5 pb-2 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-800">Explore</h1>
            <p className="text-stone-400 text-xs mt-0.5">Choose your focus</p>
          </div>
          <button className="w-9 h-9 rounded-full bg-white border border-stone-100 shadow-warm flex items-center justify-center">
            <Search size={16} className="text-stone-500" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search prayers, reflections, movement..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-stone-100 shadow-warm text-sm text-stone-700 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-gold-400/40 focus:border-gold-300 transition-all"
          />
        </div>

        {/* What do you need today */}
        <p className="text-stone-500 text-sm font-medium mb-3">What do you need today?</p>
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-5">
        {/* Focus Grid */}
        <div className="grid grid-cols-2 gap-3">
          {FOCUS_AREAS.map(({ title, subtitle, href, img, gradient }) => (
            <Link
              key={title}
              href={href}
              className="group relative rounded-2xl overflow-hidden shadow-warm h-28 block"
            >
              <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400" />
              <div className={`absolute inset-0 bg-gradient-to-t ${gradient} to-transparent`} />
              <div className="absolute inset-0 p-3 flex flex-col justify-end">
                <p className="text-white font-semibold text-sm leading-tight">{title}</p>
                <p className="text-white/70 text-[10px] mt-0.5">{subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Featured Collections */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-gold-500" />
            <h2 className="font-semibold text-stone-700 text-sm">Featured Collections</h2>
          </div>
          <div className="space-y-3">
            {COLLECTIONS.map(({ title, count, href, img, tag, premium }) => (
              <Link
                key={title}
                href={href}
                className="group flex items-center gap-4 bg-white rounded-2xl p-3 shadow-warm border border-stone-100 hover:shadow-warm-lg transition-all"
              >
                <img src={img} alt={title} className="w-16 h-14 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-stone-800 text-sm truncate">{title}</p>
                  </div>
                  <p className="text-stone-400 text-xs">{count}</p>
                  <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-1 ${
                    premium ? 'bg-gold-100 text-gold-700' : 'bg-stone-100 text-stone-500'
                  }`}>
                    {tag}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-sunrise flex items-center justify-center flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity shadow-gold-sm">
                  <span className="text-white text-xs font-bold">▶</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
