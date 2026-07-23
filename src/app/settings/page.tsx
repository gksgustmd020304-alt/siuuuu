'use client';

import React, { useState, useEffect } from 'react';
import { SystemConfig } from '@/types';
import { getStoredConfig, saveStoredConfig } from '@/lib/offlineStorage';
import { SAMPLE_GOOGLE_APPS_SCRIPT } from '@/lib/gasClient';
import { Settings, Key, Database, Copy, Check, ExternalLink, Code2, Save } from 'lucide-react';

export default function SettingsPage() {
  const [config, setConfig] = useState<SystemConfig>({
    kakaoAppKey: '',
    naverClientId: '',
    gasWebAppUrl: '',
    preferredMapProvider: 'auto',
  });

  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setConfig(getStoredConfig());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredConfig(config);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleCopyGAS = () => {
    navigator.clipboard.writeText(SAMPLE_GOOGLE_APPS_SCRIPT);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6 max-w-4xl mx-auto space-y-6 pb-24 text-slate-200">
      
      {/* Title */}
      <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
        <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">시스템 설정 및 Google API 연동</h1>
          <p className="text-xs text-slate-400">Map API 키 및 Google Sheets & Drive (GAS) 웹앱 연동</p>
        </div>
      </div>

      {/* Form Settings */}
      <form onSubmit={handleSave} className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-white flex items-center space-x-2">
          <Key className="w-4 h-4 text-sky-400" />
          <span>API 인증키 및 백엔드 WebApp URL</span>
        </h2>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Google Apps Script (GAS) Web App URL (Google Sheets & Drive DB)
            </label>
            <input
              type="url"
              value={config.gasWebAppUrl}
              onChange={(e) => setConfig({ ...config, gasWebAppUrl: e.target.value })}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full p-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-sky-500 font-mono"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              ※ GAS Web App URL 등록 시 모든 현장 조사 데이터와 사진이 Google Sheets 및 Drive에 자동 기록됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Kakao Map JavaScript Key (선택)</label>
              <input
                type="text"
                value={config.kakaoAppKey}
                onChange={(e) => setConfig({ ...config, kakaoAppKey: e.target.value })}
                placeholder="카카오 개발자 자바스크립트 키"
                className="w-full p-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-sky-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Naver Map Client ID (선택)</label>
              <input
                type="text"
                value={config.naverClientId}
                onChange={(e) => setConfig({ ...config, naverClientId: e.target.value })}
                placeholder="네이버 클라우드 Client ID"
                className="w-full p-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-sky-500 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs text-emerald-400 font-semibold">
            {isSaved && '✓ 설정이 로컬 저장소에 저장되었습니다!'}
          </span>
          <button
            type="submit"
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 flex items-center space-x-1.5 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>설정 저장</span>
          </button>
        </div>
      </form>

      {/* GAS Source Code Guide & Viewer */}
      <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-sm font-bold text-white">Google Apps Script (Code.gs) 배포 소스코드</h2>
          </div>
          <button
            onClick={handleCopyGAS}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center space-x-1 transition-all"
          >
            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? '복사 완료!' : '전체 소스코드 복사'}</span>
          </button>
        </div>

        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2">
          <p className="font-semibold text-slate-300">💡 Google Sheets 연동 3단계 가이드:</p>
          <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed">
            <li>Google Drive에서 새 구글 스프레드시트를 만들고 이름을 <code className="text-sky-400">부산진구_공개공지_DB</code>로 지정합니다.</li>
            <li>상단 메뉴의 <code className="text-amber-400">확장 프로그램 &gt; Apps Script</code>를 클릭합니다.</li>
            <li>위 '전체 소스코드 복사' 버튼을 눌러 붙여넣은 뒤, <code className="text-emerald-400">배포 &gt; 새 배포 &gt; 웹 앱</code>으로 선택하고 액세스 권한을 "모든 사용자(Anyone)"로 지정하여 배포 URL을 발급받아 위 입력란에 붙여넣습니다.</li>
          </ol>
        </div>

        <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto text-[11px] font-mono text-slate-300 max-h-72 leading-relaxed">
          {SAMPLE_GOOGLE_APPS_SCRIPT}
        </pre>
      </div>

    </div>
  );
}
