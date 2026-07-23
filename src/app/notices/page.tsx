'use client';

import React, { useState, useEffect } from 'react';
import { Notice } from '@/types';
import { getStoredNotices } from '@/lib/offlineStorage';
import { Bell, Calendar, User, Info } from 'lucide-react';

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    setNotices(getStoredNotices());
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6 max-w-4xl mx-auto space-y-6 pb-24 text-slate-200">
      
      {/* Title Header */}
      <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
        <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">부산진구 현장조사 지침 및 공지사항</h1>
          <p className="text-xs text-slate-400">조사원 전달사항 및 업데이트 안내</p>
        </div>
      </div>

      {/* Notice List */}
      <div className="space-y-4">
        {notices.map((n) => (
          <div key={n.id} className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 space-y-3 shadow-xl hover:border-slate-700 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-800/80 pb-2">
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                <span>{n.제목}</span>
              </h2>
              <div className="flex items-center space-x-3 text-xs text-slate-400">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{n.작성일}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>{n.작성자}</span>
                </span>
              </div>
            </div>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {n.내용}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}
