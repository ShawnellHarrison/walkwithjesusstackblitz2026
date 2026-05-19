'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Chrome as Home, Compass, PersonStanding, BookOpen, Users, User, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/move', label: 'Move', icon: PersonStanding },
  { href: '/reflect', label: 'Reflect', icon: BookOpen },
  { href: '/community', label: 'Community', icon: Users },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-stone-100">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href === '/move' && pathname.startsWith('/move')) ||
            (href === '/reflect' && pathname.startsWith('/reflect')) ||
            (href === '/explore' && pathname.startsWith('/explore')) ||
            (href === '/community' && pathname.startsWith('/community'));

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 min-w-[52px] transition-all duration-200',
                isActive ? 'text-gold-600' : 'text-stone-400 hover:text-stone-600'
              )}
            >
              <div className={cn(
                'w-9 h-9 flex items-center justify-center rounded-2xl transition-all duration-200',
                isActive ? 'bg-gold-50' : ''
              )}>
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 1.75}
                  className={cn(isActive ? 'text-gold-600' : 'text-stone-400')}
                />
              </div>
              <span className={cn(
                'text-[9px] font-semibold tracking-wide leading-none',
                isActive ? 'text-gold-600' : 'text-stone-400'
              )}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function TopNav({
  title,
  showProfile = true,
  right,
}: {
  title?: string;
  showProfile?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 bg-[#faf7f2]/90 backdrop-blur-lg border-b border-stone-100/60 px-4 py-3">
      <div className="flex items-center justify-between max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          {title ? (
            <span className="font-serif font-semibold text-stone-800 text-lg">{title}</span>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm">
                <span className="text-white text-[10px] font-bold">✦</span>
              </div>
              <span className="font-serif font-semibold text-gold-700 text-lg">Move With Grace</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {right}
          {showProfile && (
            <Link
              href="/profile"
              className="w-8 h-8 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-gold-sm hover:scale-105 transition-transform"
            >
              <User size={15} className="text-white" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
