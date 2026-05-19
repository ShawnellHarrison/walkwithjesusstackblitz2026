'use client';

import { useState } from 'react';
import { useProtectedRoute } from '@/hooks/use-protected-route';
import { useAuth } from '@/lib/auth-context';
import { BottomNav, TopNav } from '@/components/nav';
import {
  Sparkles, Check, Mic, Music, BookOpen, Wind,
  PersonStanding, Users, BookMarked, Star, ArrowRight, Shield
} from 'lucide-react';
import { toast } from 'sonner';

const FREE_FEATURES = [
  'Daily scripture & reflections',
  'Basic movement tracking',
  'Prayer wall access',
  'Community encouragement',
  'Mood check-in',
  '5 private prayers',
];

const PREMIUM_FEATURES = [
  { icon: Mic, label: 'Unlimited audio prayers', description: 'Share your heart through voice' },
  { icon: PersonStanding, label: 'Guided prayer walks', description: 'Walk and pray with audio guides' },
  { icon: BookMarked, label: 'Premium devotionals', description: 'Deep spiritual content daily' },
  { icon: Music, label: 'Worship ambience', description: 'Peaceful background for reflection' },
  { icon: PersonStanding, label: 'Stretching sessions', description: 'Faith-inspired movement flows' },
  { icon: Wind, label: 'Breathing sessions', description: 'Guided breath prayers' },
  { icon: Users, label: 'Private prayer circles', description: 'Intimate groups of trust' },
  { icon: BookOpen, label: 'Cloud journal backup', description: 'Your reflections, safely stored' },
  { icon: Star, label: 'Advanced reflections', description: 'Deeper prompts and insights' },
  { icon: Shield, label: 'Ad-free experience', description: 'Peaceful, uninterrupted space' },
];

export default function PremiumPage() {
  const { user, loading } = useProtectedRoute();
  const { profile } = useAuth();
  const [upgrading, setUpgrading] = useState(false);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/create-checkout`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            userId: user?.id,
            email: user?.email,
            priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID || 'price_grace_plus',
            successUrl: `${window.location.origin}/dashboard?upgraded=true`,
            cancelUrl: `${window.location.origin}/premium`,
          }),
        }
      );
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Unable to start checkout. Please try again.');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setUpgrading(false);
    }
  };

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      <TopNav title="Grace Plus" showProfile={false} />

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Hero */}
        <div className="relative rounded-3xl overflow-hidden shadow-warm-lg">
          <div className="gradient-prayer p-6 text-center">
            <div className="absolute inset-0 animate-shimmer opacity-20" />
            <div className="relative">
              <div className="w-16 h-16 bg-gold-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gold-400/30 animate-pulse-glow">
                <Sparkles size={28} className="text-gold-300" />
              </div>
              <span className="badge-premium mb-3 inline-block">Grace Plus</span>
              <h1 className="font-serif text-3xl font-bold text-white mb-2">Deepen everything</h1>
              <p className="text-cream-200/80 text-sm leading-relaxed max-w-xs mx-auto">
                Unlimited access to audio prayers, guided walks, worship ambience, devotionals, and more.
              </p>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-3xl p-6 shadow-warm-lg border-2 border-gold-400 relative overflow-hidden">
          <div className="absolute top-0 right-0 gradient-sunrise px-4 py-1 rounded-bl-2xl">
            <span className="text-white text-xs font-bold">MOST POPULAR</span>
          </div>
          <div className="text-center mb-5">
            <div className="flex items-baseline justify-center gap-1 mt-2">
              <span className="text-stone-400 text-sm">$</span>
              <span className="font-serif text-5xl font-bold text-stone-800">2</span>
              <span className="font-serif text-3xl font-bold text-stone-800">.75</span>
              <span className="text-stone-400 text-sm">/month</span>
            </div>
            <p className="text-stone-500 text-xs mt-1">Billed monthly. Cancel anytime.</p>
          </div>

          <button
            onClick={handleUpgrade}
            disabled={upgrading}
            className="w-full btn-gold py-4 text-base font-bold shadow-gold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {upgrading ? (
              <span className="animate-pulse">Opening checkout...</span>
            ) : (
              <>
                <Sparkles size={16} />
                Upgrade to Grace Plus
                <ArrowRight size={16} />
              </>
            )}
          </button>
          <p className="text-center text-xs text-stone-400 mt-3">Secure payment via Stripe. No hidden fees.</p>
        </div>

        {/* Premium Features */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <h2 className="font-semibold text-stone-700 mb-4 flex items-center gap-2">
            <Star size={14} className="text-gold-500" />
            Everything in Grace Plus
          </h2>
          <div className="space-y-3">
            {PREMIUM_FEATURES.map(({ icon: Icon, label, description }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gold-50 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={14} className="text-gold-600" />
                </div>
                <div>
                  <p className="text-stone-800 text-sm font-medium">{label}</p>
                  <p className="text-stone-400 text-xs">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Free Tier */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <h2 className="font-semibold text-stone-700 mb-4 text-sm">Always free, always with you</h2>
          <div className="space-y-2">
            {FREE_FEATURES.map((feature) => (
              <div key={feature} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-sage-100 flex items-center justify-center flex-shrink-0">
                  <Check size={11} className="text-sage-600" />
                </div>
                <span className="text-stone-600 text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div className="bg-gold-50 rounded-3xl p-5 border border-gold-200">
          <p className="font-serif text-stone-700 italic leading-relaxed text-sm">
            &ldquo;Grace Plus transformed my prayer life. The guided prayer walks changed how I connect with God while I move.&rdquo;
          </p>
          <p className="text-gold-600 text-xs font-medium mt-2">— Grace Plus member</p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
