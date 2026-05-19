'use client';

import { useProtectedRoute } from '@/hooks/use-protected-route';
import { BottomNav, TopNav } from '@/components/nav';
import { Bell, Shield, Eye, Moon, Wifi, ChevronRight, Info } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

function SettingToggle({ label, description, icon: Icon, iconBg, iconColor }: {
  label: string;
  description: string;
  icon: any;
  iconBg: string;
  iconColor: string;
}) {
  const [enabled, setEnabled] = useState(false);
  return (
    <div className="flex items-center gap-3 py-3">
      <div className={`w-9 h-9 ${iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon size={15} className={iconColor} />
      </div>
      <div className="flex-1">
        <p className="text-stone-800 text-sm font-medium">{label}</p>
        <p className="text-stone-400 text-xs">{description}</p>
      </div>
      <button
        onClick={() => setEnabled(!enabled)}
        className={`w-11 h-6 rounded-full transition-all duration-200 relative flex-shrink-0 ${
          enabled ? 'bg-gradient-sunrise' : 'bg-stone-200'
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${
            enabled ? 'left-5.5 translate-x-0.5' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { user, loading } = useProtectedRoute();

  if (loading || !user) return (
    <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full bg-gradient-sunrise animate-pulse shadow-gold" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf7f2] pb-28">
      <TopNav title="Settings" showProfile={false} />

      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Notifications */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <h2 className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2">
            <Bell size={14} className="text-gold-500" />
            Notifications
          </h2>
          <div className="divide-y divide-stone-100">
            <SettingToggle label="Daily Scripture" description="Morning verse delivered to you" icon={Bell} iconBg="bg-gold-50" iconColor="text-gold-600" />
            <SettingToggle label="Movement Reminder" description="Gentle nudge to move today" icon={Bell} iconBg="bg-teal-50" iconColor="text-teal-600" />
            <SettingToggle label="Prayer Responses" description="When someone responds to your prayer" icon={Bell} iconBg="bg-rose-50" iconColor="text-rose-500" />
          </div>
        </div>

        {/* Privacy */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <h2 className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2">
            <Shield size={14} className="text-sage-500" />
            Privacy
          </h2>
          <div className="divide-y divide-stone-100">
            <SettingToggle label="Anonymous Prayers" description="Hide your name on shared prayers by default" icon={Eye} iconBg="bg-sage-50" iconColor="text-sage-600" />
            <SettingToggle label="Private Activity" description="Keep your movement stats private" icon={Shield} iconBg="bg-stone-100" iconColor="text-stone-500" />
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <h2 className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2">
            <Moon size={14} className="text-stone-500" />
            Appearance
          </h2>
          <div className="divide-y divide-stone-100">
            <SettingToggle label="Reduce Motion" description="Minimize animations" icon={Moon} iconBg="bg-stone-100" iconColor="text-stone-500" />
          </div>
        </div>

        {/* Offline */}
        <Link href="/offline" className="flex items-center gap-3 p-4 bg-white rounded-2xl shadow-warm border border-gold-100/50 hover:shadow-warm-lg transition-all">
          <div className="w-9 h-9 bg-teal-50 rounded-xl flex items-center justify-center">
            <Wifi size={15} className="text-teal-600" />
          </div>
          <div className="flex-1">
            <p className="text-stone-800 text-sm font-medium">Offline Mode</p>
            <p className="text-stone-400 text-xs">Available content without internet</p>
          </div>
          <ChevronRight size={15} className="text-stone-300" />
        </Link>

        {/* About */}
        <div className="bg-white rounded-3xl p-5 shadow-warm border border-gold-100/50">
          <div className="flex items-center gap-2 mb-3">
            <Info size={14} className="text-stone-400" />
            <h2 className="font-semibold text-stone-700 text-sm">About</h2>
          </div>
          <div className="space-y-2 text-sm text-stone-500">
            <div className="flex justify-between">
              <span>Version</span>
              <span className="text-stone-400">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>Platform</span>
              <span className="text-stone-400">Web PWA</span>
            </div>
          </div>
          <div className="flex gap-4 mt-4 text-xs text-gold-600">
            <button className="hover:underline">Privacy Policy</button>
            <button className="hover:underline">Terms of Service</button>
            <button className="hover:underline">Contact</button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
