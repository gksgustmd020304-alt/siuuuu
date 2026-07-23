'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SurveyDashboard } from '@/components/admin/SurveyDashboard';
import { OpenSpaceManager } from '@/components/admin/OpenSpaceManager';
import { UserManager } from '@/components/admin/UserManager';
import { NoticeManager } from '@/components/admin/NoticeManager';
import { OpenSpace, SurveyRecord, User, Notice } from '@/types';
import { getStoredOpenSpaces, getStoredSurveyRecords, getStoredUsers, getStoredNotices } from '@/lib/offlineStorage';
import { useAuth } from '@/hooks/useAuth';
import { Shield, BarChart3, Building2, Users, Bell, Lock } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const { isAdmin, isLoaded } = useAuth();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'spaces' | 'users' | 'notices'>('dashboard');

  const [openSpaces, setOpenSpaces] = useState<OpenSpace[]>([]);
  const [surveyRecords, setSurveyRecords] = useState<SurveyRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    setOpenSpaces(getStoredOpenSpaces());
    setSurveyRecords(getStoredSurveyRecords());
    setUsers(getStoredUsers());
    setNotices(getStoredNotices());
  }, []);

  if (!isLoaded) return null;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center text-slate-300">
        <Lock className="w-12 h-12 text-rose-500 mb-3 animate-bounce" />
        <h2 className="text-xl font-bold text-white mb-2">관리자 권한이 필요합니다.</h2>
        <p className="text-xs text-slate-400 max-w-sm mb-4">
          상단 헤더 우측의 역할 전환 스위치를 눌러 "관리자 모드"로 전환해 주세요.
        </p>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 bg-sky-500 text-slate-950 font-bold rounded-xl text-xs"
        >
          메인 지도로 이동
        </button>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: '조사현황 통계', icon: BarChart3 },
    { id: 'spaces', label: '공개공지 관리', icon: Building2 },
    { id: 'users', label: '사용자 권한', icon: Users },
    { id: 'notices', label: '공지사항 관리', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6 max-w-7xl mx-auto space-y-6 pb-24">
      
      {/* Admin Title */}
      <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 flex items-center justify-center shadow-lg">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">부산진구 공개공지 관리자 센터</h1>
          <p className="text-xs text-slate-400">전체 공개공지 데이터, 사용자 권한 및 보고서 관리</p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'dashboard' && (
          <SurveyDashboard openSpaces={openSpaces} surveyRecords={surveyRecords} />
        )}

        {activeTab === 'spaces' && (
          <OpenSpaceManager openSpaces={openSpaces} onUpdateSpaces={setOpenSpaces} />
        )}

        {activeTab === 'users' && (
          <UserManager users={users} onUpdateUsers={setUsers} />
        )}

        {activeTab === 'notices' && (
          <NoticeManager notices={notices} onUpdateNotices={setNotices} />
        )}
      </div>

    </div>
  );
}
