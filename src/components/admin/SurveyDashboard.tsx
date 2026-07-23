'use client';

import React from 'react';
import { OpenSpace, SurveyRecord } from '@/types';
import { Building2, CheckCircle2, Clock, AlertTriangle, Download, FileSpreadsheet, Percent, BarChart3 } from 'lucide-react';
import { exportOpenSpacesToCSV, exportSurveyRecordsToCSV } from '@/lib/csvExporter';

interface SurveyDashboardProps {
  openSpaces: OpenSpace[];
  surveyRecords: SurveyRecord[];
}

export function SurveyDashboard({ openSpaces, surveyRecords }: SurveyDashboardProps) {
  const total = openSpaces.length;
  const completed = openSpaces.filter(s => s.조사상태 === '조사완료').length;
  const pending = openSpaces.filter(s => s.조사상태 === '미조사').length;
  const problem = openSpaces.filter(s => s.조사상태 === '문제있음').length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-sky-400" />
            <span>부산진구 공개공지 조사 현황 통계</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">실시간 이력 및 CSV 데이터 내보내기</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportOpenSpacesToCSV(openSpaces)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 flex items-center space-x-1.5 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>공개공지 목록 CSV</span>
          </button>
          <button
            onClick={() => exportSurveyRecordsToCSV(surveyRecords)}
            className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-600/20 flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>조사 기록 전체 CSV</span>
          </button>
        </div>
      </div>

      {/* Progress Bar & Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total & Rate Card */}
        <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>전체 조사율</span>
            <Percent className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{completionRate}%</div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-sky-400 h-full rounded-full transition-all" style={{ width: `${completionRate}%` }} />
          </div>
          <div className="text-[11px] text-slate-400">총 {total}개소 중 {completed}개 완료</div>
        </div>

        {/* Completed Card */}
        <div className="bg-emerald-950/40 p-4 rounded-2xl border border-emerald-800/60 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-400">
            <span>조사 완료</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-300">{completed}개소</div>
          <div className="text-[11px] text-emerald-400/80">정기 점검 및 양호 판정</div>
        </div>

        {/* Pending Card */}
        <div className="bg-amber-950/40 p-4 rounded-2xl border border-amber-800/60 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-amber-400">
            <span>미조사 (대기)</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-300">{pending}개소</div>
          <div className="text-[11px] text-amber-400/80">금기 현장 점검 대상</div>
        </div>

        {/* Problem Card */}
        <div className="bg-rose-950/40 p-4 rounded-2xl border border-rose-800/60 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-rose-400">
            <span>문제 있음 (시정)</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-rose-300">{problem}개소</div>
          <div className="text-[11px] text-rose-400/80">불법 적치 / 파손 적발</div>
        </div>

      </div>

    </div>
  );
}
