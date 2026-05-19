'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [magicLinkMode, setMagicLinkMode] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  useEffect(() => {
    if (!loading && user) router.push('/dashboard');
  }, [user, loading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) throw error;
      setMagicSent(true);
      toast.success('Magic link sent! Check your email.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send magic link.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return null;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden gradient-spiritual">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/1261728/pexels-photo-1261728.jpeg?auto=compress&cs=tinysrgb&w=1200"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold">
              <span className="text-white font-bold">✦</span>
            </div>
            <span className="font-serif font-bold text-gold-800 text-xl">Move With Grace</span>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-stone-800 mb-2">Welcome back</h1>
          <p className="text-stone-500">Continue your journey of grace</p>
        </div>

        <div className="bg-white/90 backdrop-blur-lg rounded-3xl p-8 shadow-warm-lg border border-gold-100">
          {magicSent ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-gold-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={28} className="text-gold-600" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-stone-800 mb-2">Check your email</h3>
              <p className="text-stone-500 text-sm leading-relaxed">
                We sent a magic link to <strong>{email}</strong>. Click it to sign in instantly.
              </p>
              <button
                onClick={() => { setMagicSent(false); setMagicLinkMode(false); }}
                className="mt-6 text-gold-600 text-sm font-medium hover:underline"
              >
                Try a different method
              </button>
            </div>
          ) : (
            <>
              {/* Toggle */}
              <div className="flex bg-cream-100 rounded-2xl p-1 mb-6">
                <button
                  onClick={() => setMagicLinkMode(false)}
                  className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all ${
                    !magicLinkMode ? 'bg-white shadow-warm text-stone-800' : 'text-stone-500'
                  }`}
                >
                  Password
                </button>
                <button
                  onClick={() => setMagicLinkMode(true)}
                  className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all ${
                    magicLinkMode ? 'bg-white shadow-warm text-stone-800' : 'text-stone-500'
                  }`}
                >
                  Magic Link
                </button>
              </div>

              <form onSubmit={magicLinkMode ? handleMagicLink : handleLogin} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gold-200 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 text-stone-800 placeholder-stone-400 transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                {!magicLinkMode && (
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 rounded-2xl border border-gold-200 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 text-stone-800 placeholder-stone-400 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold py-3.5 font-semibold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                >
                  {submitting ? (
                    <span className="animate-pulse">
                      {magicLinkMode ? 'Sending link...' : 'Signing in...'}
                    </span>
                  ) : (
                    <>
                      {magicLinkMode ? (
                        <>
                          <Sparkles size={16} />
                          Send Magic Link
                        </>
                      ) : (
                        <>
                          Sign In
                          <ArrowRight size={16} />
                        </>
                      )}
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-sm text-stone-500 mt-6">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="text-gold-600 font-semibold hover:underline">
                  Create one free
                </Link>
              </p>
            </>
          )}
        </div>

        <p className="text-center text-xs text-stone-400 mt-6">
          By continuing, you agree to our terms of service and privacy policy.
        </p>
      </div>
    </main>
  );
}
