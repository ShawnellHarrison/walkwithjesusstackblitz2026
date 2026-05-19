'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { ArrowRight, Heart, Leaf, HandHelping, Users, Sparkles, Play, ChevronDown } from 'lucide-react';

const features = [
  {
    icon: Heart,
    title: 'Strengthen Your Body',
    description: 'Gentle, restorative movement guided by faith. Walking, stretching, breathing — all as worship.',
    color: 'text-rose-500',
    bg: 'bg-rose-50',
  },
  {
    icon: Leaf,
    title: 'Renew Your Mind',
    description: 'Daily scripture, mood-adaptive reflections, and a sacred journal for your spiritual journey.',
    color: 'text-sage-500',
    bg: 'bg-sage-50',
  },
  {
    icon: HandHelping,
    title: 'Deepen Your Spirit',
    description: 'Prayer wall, audio prayers, and community intercession. Carry each other\u2019s burdens.',
    color: 'text-gold-600',
    bg: 'bg-gold-50',
  },
  {
    icon: Users,
    title: 'Walk in Community',
    description: 'A peaceful space to encourage, listen, and move together — no competition, only grace.',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
];

const testimonials = [
  {
    name: 'Sarah M.',
    text: 'This app transformed my mornings. I walk and pray at the same time — it feels like communion.',
    avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
  },
  {
    name: 'Marcus T.',
    text: 'The prayer wall moved me to tears. Someone prayed for me when I felt completely alone.',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100',
  },
  {
    name: 'Grace O.',
    text: 'Finally a wellness app that honors my whole self — body, mind, and spirit together.',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100',
  },
];

export default function LandingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) return null;

  return (
    <main className="min-h-screen bg-cream-100 overflow-x-hidden">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrollY > 20 ? 'glass shadow-warm border-b border-gold-200/30' : 'bg-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm">
              <span className="text-white text-xs font-bold">✦</span>
            </div>
            <span className="font-serif font-semibold text-gold-800 text-lg">Move With Grace</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-stone-600 font-medium text-sm hover:text-gold-600 transition-colors px-3 py-1.5"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="btn-gold px-4 py-2 text-sm font-semibold shadow-gold-sm"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="Sunrise path"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0e05]/60 via-[#2d1e0f]/40 to-cream-100" />
        </div>

        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              width: `${20 + i * 15}px`,
              height: `${20 + i * 15}px`,
              left: `${10 + i * 15}%`,
              top: `${20 + (i % 3) * 20}%`,
              animationDelay: `${i * 1.2}s`,
              animationDuration: `${6 + i * 2}s`,
            }}
          />
        ))}

        <div className="relative z-10 text-center px-4 py-20 pt-28 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-6 shadow-warm">
            <Sparkles size={14} className="text-gold-500" />
            <span className="text-gold-700 text-sm font-medium">Mind. Body. Spirit. All in His Grace.</span>
          </div>

          <h1 className="font-serif text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Move<br />
            <span className="text-gradient-gold">With Grace</span>
          </h1>

          <p className="text-cream-100/90 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            A modern Christian wellness platform that unites movement, prayer, reflection, and community in one peaceful space.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="btn-gold px-8 py-4 text-base font-semibold shadow-gold flex items-center gap-2 group"
            >
              Begin Your Journey
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="glass text-white px-8 py-4 rounded-full font-medium text-base hover:bg-white/20 transition-all flex items-center gap-2"
            >
              <Play size={16} />
              See How It Works
            </Link>
          </div>

          <div className="mt-16 flex items-center justify-center gap-8 text-white/70">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">5,200+</div>
              <div className="text-sm">Daily Movers</div>
            </div>
            <div className="w-px h-10 bg-white/20" />
            <div className="text-center">
              <div className="text-2xl font-bold text-white">12,000+</div>
              <div className="text-sm">Prayers Shared</div>
            </div>
            <div className="w-px h-10 bg-white/20" />
            <div className="text-center">
              <div className="text-2xl font-bold text-white">48,000+</div>
              <div className="text-sm">Prayers Prayed</div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown size={24} className="text-white/60" />
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-cream-100">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-serif text-4xl font-bold text-stone-800 mb-4">
              Your whole self, <span className="text-gradient-gold">cared for</span>
            </h2>
            <p className="text-stone-500 text-lg max-w-xl mx-auto leading-relaxed">
              Not a fitness competition. Not a church app. A sacred space for every part of who you are.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, description, color, bg }) => (
              <div
                key={title}
                className="group p-7 rounded-3xl bg-white shadow-warm hover:shadow-warm-lg transition-all duration-300 hover:-translate-y-1 border border-gold-100/50"
              >
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className={color} />
                </div>
                <h3 className="font-serif text-xl font-semibold text-stone-800 mb-2">{title}</h3>
                <p className="text-stone-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prayer Wall Preview */}
      <section className="py-20 px-4 gradient-prayer">
        <div className="max-w-4xl mx-auto text-center">
          <HandHelping size={32} className="text-gold-400 mx-auto mb-4" />
          <h2 className="font-serif text-4xl font-bold text-white mb-4">
            You are not alone
          </h2>
          <p className="text-cream-200 text-lg mb-8 leading-relaxed">
            Share your prayers, listen to others, and intercede for your community — with peace, anonymity, and grace.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            {[
              { category: 'healing', text: 'Please pray for my mother\'s recovery. She starts treatment this week.', count: 47 },
              { category: 'anxiety', text: 'Struggling with fear about the future. Please lift me up.', count: 89 },
              { category: 'gratitude', text: 'God answered my prayer today. My son is safe. I am overwhelmed with gratitude.', count: 134 },
            ].map((p, i) => (
              <div key={i} className="glass-dark p-5 rounded-2xl text-left">
                <span className="text-gold-400 text-xs font-semibold uppercase tracking-widest">{p.category}</span>
                <p className="text-cream-100 text-sm mt-2 leading-relaxed line-clamp-3">{p.text}</p>
                <div className="flex items-center gap-1 mt-3">
                  <HandHelping size={12} className="text-gold-400" />
                  <span className="text-gold-400 text-xs">{p.count} prayed</span>
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/signup"
            className="btn-gold px-8 py-4 text-base font-semibold inline-flex items-center gap-2 shadow-gold"
          >
            Join the Prayer Wall
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-cream-100">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl font-bold text-stone-800 mb-3">
              Stories of <span className="text-gradient-gold">Grace</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map(({ name, text, avatar }) => (
              <div key={name} className="bg-white p-6 rounded-3xl shadow-warm border border-gold-100/50">
                <p className="text-stone-600 leading-relaxed italic mb-4">&ldquo;{text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <img src={avatar} alt={name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-stone-800 text-sm">{name}</p>
                    <p className="text-gold-500 text-xs">Grace Plus Member</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium CTA */}
      <section className="py-20 px-4 gradient-warm">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-gold-100 border border-gold-300 px-4 py-2 rounded-full mb-6">
            <Sparkles size={14} className="text-gold-600" />
            <span className="text-gold-700 text-sm font-semibold">Grace Plus — $2.75/month</span>
          </div>
          <h2 className="font-serif text-4xl font-bold text-stone-800 mb-4">
            Deepen your practice
          </h2>
          <p className="text-stone-600 text-lg mb-8 leading-relaxed">
            Unlimited audio prayers, guided prayer walks, worship ambience, premium devotionals, and private circles.
          </p>
          <Link
            href="/signup"
            className="btn-gold px-8 py-4 text-base font-semibold inline-flex items-center gap-2 shadow-gold"
          >
            Start Free, Upgrade Anytime
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 bg-stone-900 text-stone-400">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-full bg-gradient-sunrise flex items-center justify-center">
              <span className="text-white text-xs">✦</span>
            </div>
            <span className="font-serif text-white font-semibold">Move With Grace</span>
          </div>
          <p className="text-sm mb-4">Mind. Body. Spirit. All in His Grace.</p>
          <div className="flex items-center justify-center gap-6 text-sm mb-4">
            <Link href="/login" className="hover:text-gold-400 transition-colors">Sign In</Link>
            <Link href="/signup" className="hover:text-gold-400 transition-colors">Get Started</Link>
            <Link href="/premium" className="hover:text-gold-400 transition-colors">Grace Plus</Link>
            <Link href="/prayer-wall" className="hover:text-gold-400 transition-colors">Prayer Wall</Link>
          </div>
          <p className="text-xs text-stone-600">© 2024 Move With Grace. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
