'use client';

import React from 'react';
import { Search, X, Filter, CheckCircle2, Clock, AlertTriangle, Building2 } from 'lucide-react';
import { SurveyStatus } from '@/types';

interface MapFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: 'ALL' | SurveyStatus;
  onStatusFilterChange: (status: 'ALL' | SurveyStatus) => void;
  totalCount: number;
  filteredCount: number;
}

export function MapFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  totalCount,
  filteredCount,
}: MapFilterBarProps) {
  const filterOptions: { label: string; value: 'ALL' | SurveyStatus; color: string; icon: any }[] = [
    { label: '전체', value: 'ALL', color: 'bg-slate-800 text-slate-200 border-slate-700', icon: Building2 },
    { label: '조사 완료', value: '조사완료', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80', icon: CheckCircle2 },
    { label: '미조사', value: '미조사', color: 'bg-amber-950/80 text-amber-300 border-amber-800/80', icon: Clock },
    { label: '문제 있음', value: '문제있음', color: 'bg-rose-950/80 text-rose-300 border-rose-800/80', icon: AlertTriangle },
  ];

  return (
    <div className="absolute top-4 left-4 right-16 md:right-auto md:w-96 z-10 space-y-2">
      
      {/* Search Input Box */}
      <div className="relative shadow-2xl">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="h-4 h-4 text-sky-400" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="건물명 또는 주소 검색..."
          className="w-full pl-10 pr-9 py-2.5 bg-slate-900/90 backdrop-blur-md text-slate-100 text-sm rounded-xl border border-slate-700/80 focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none shadow-xl placeholder-slate-400"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
        {filterOptions.map((opt) => {
          const Icon = opt.icon;
          const isSelected = statusFilter === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onStatusFilterChange(opt.value)}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap transition-all backdrop-blur-md shadow-md ${
                isSelected
                  ? 'ring-2 ring-sky-400 font-bold bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : opt.color
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{opt.label}</span>
            </button>
          );
        })}

        {/* Counter Badge */}
        <div className="ml-auto px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-[11px] font-semibold text-slate-400 rounded-lg border border-slate-800 whitespace-nowrap">
          {filteredCount}/{totalCount}개
        </div>
      </div>

    </div>
  );
}
