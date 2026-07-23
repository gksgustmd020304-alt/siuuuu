'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Map, Bell, Shield, Settings, FileText } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export function Navbar() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const navItems = [
    { label: '지도 (Map)', href: '/', icon: Map },
    { label: '공지사항', href: '/notices', icon: Bell },
    ...(isAdmin ? [{ label: '관리자 센터', href: '/admin', icon: Shield }] : []),
    { label: '설정 & GAS', href: '/settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 text-slate-300 md:relative md:bg-transparent md:border-b md:border-slate-800/60 md:backdrop-blur-none">
      <div className="max-w-7xl mx-auto px-4 flex justify-around md:justify-start md:space-x-2 py-2 md:py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 font-semibold'
                  : 'hover:bg-slate-800/80 hover:text-slate-100 text-slate-400'
              }`}
            >
              <Icon className={`w-4 h-4 md:w-4 md:h-4 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
