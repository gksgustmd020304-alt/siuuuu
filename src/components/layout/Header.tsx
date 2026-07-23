'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, User as UserIcon, Bell, Settings, Wifi, WifiOff, MapPin, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useOfflineSync } from '@/hooks/useOfflineSync';

export function Header() {
  const { user, isAdmin, switchRole, loginWithGoogle } = useAuth();
  const { isOnline, pendingSyncCount } = useOfflineSync();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Title */}
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-extrabold tracking-wider text-sky-400 uppercase">부산진구</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">GAS & Map</span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-100 group-hover:text-sky-400 transition-colors">
              공개공지 현장조사 관리시스템
            </h1>
          </div>
        </Link>

        {/* Right Status & Controls */}
        <div className="flex items-center space-x-3">
          
          {/* Online / Offline Sync Badge */}
          <div className={`hidden sm:flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-full border ${
            isOnline 
              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60' 
              : 'bg-amber-950/60 text-amber-400 border-amber-800/60 animate-pulse'
          }`}>
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? '온라인 연동' : '오프라인 (대기 중)'}</span>
            {pendingSyncCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 text-[10px] bg-amber-500 text-slate-950 font-bold rounded-full">
                {pendingSyncCount}
              </span>
            )}
          </div>

          {/* Quick Role Switcher (Admin vs Surveyor) for seamless testing */}
          <div className="bg-slate-800/90 p-1 rounded-lg border border-slate-700 flex items-center text-xs">
            <button
              onClick={() => switchRole('surveyor')}
              className={`px-2.5 py-1 rounded-md transition-all font-medium flex items-center space-x-1 ${
                !isAdmin 
                  ? 'bg-sky-500 text-white shadow-sm font-semibold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="일반 조사원 모드로 전환"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">조사자 모드</span>
            </button>

            <button
              onClick={() => switchRole('admin')}
              className={`px-2.5 py-1 rounded-md transition-all font-medium flex items-center space-x-1 ${
                isAdmin 
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="관리자 권한으로 전환"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden md:inline">관리자 모드</span>
            </button>
          </div>

          {/* Notices Link */}
          <Link
            href="/notices"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors relative"
            title="공지사항"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-sky-400 rounded-full"></span>
          </Link>

          {/* Settings Link */}
          <Link
            href="/settings"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="시스템 설정 (Kakao/Naver Map Key & GAS 연동)"
          >
            <Settings className="w-5 h-5" />
          </Link>
        </div>

      </div>
    </header>
  );
}
