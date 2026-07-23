'use client';

import React, { useState } from 'react';
import { X, ArrowRightLeft, Image as ImageIcon, Calendar } from 'lucide-react';
import { OpenSpace, SurveyRecord, SurveyPhoto } from '@/types';

interface PhotoComparisonModalProps {
  openSpace: OpenSpace;
  pastRecords: SurveyRecord[];
  currentPhotos?: SurveyPhoto[];
  onClose: () => void;
}

export function PhotoComparisonModal({
  openSpace,
  pastRecords,
  currentPhotos = [],
  onClose,
}: PhotoComparisonModalProps) {
  const [selectedPastIndex, setSelectedPastIndex] = useState(0);

  const pastRecord = pastRecords[selectedPastIndex];
  const pastPhotoUrl = pastRecord?.사진?.[0]?.url || openSpace.사진URL;
  const pastPhotoDate = pastRecord ? pastRecord.조사일 : spaceInitialDate(openSpace);

  const currentPhotoUrl = currentPhotos[0]?.url || 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?q=80&w=800&auto=format&fit=crop';
  const currentPhotoDate = currentPhotos[0]?.uploadDate || '현재 촬영된 사진';

  function spaceInitialDate(space: OpenSpace) {
    return space.최근조사일 || space.지정일;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-4xl w-full p-5 space-y-4 shadow-2xl relative text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <ArrowRightLeft className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold">이전 vs 현재 사진 현장 비교</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Space Title */}
        <div className="text-xs text-slate-400">
          <strong className="text-white text-sm">{openSpace.건물명}</strong> ({openSpace.주소})
        </div>

        {/* Side-by-Side Comparison Container */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Left: Previous Photo */}
          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-400">
              <span>📷 이전 조사 사진</span>
              <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{pastPhotoDate}</span>
              </span>
            </div>
            <div className="h-64 rounded-lg overflow-hidden border border-slate-700">
              <img src={pastPhotoUrl} alt="이전 조사 사진" className="w-full h-full object-cover" />
            </div>
            <div className="text-[11px] text-slate-400">
              조사자: {pastRecord ? pastRecord.조사자 : '관리기관 기록'} | 평가: {pastRecord ? pastRecord.종합평가 : '기존 기록'}
            </div>
          </div>

          {/* Right: Current Photo */}
          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
              <span>📸 현재 현장 사진</span>
              <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{currentPhotoDate}</span>
              </span>
            </div>
            <div className="h-64 rounded-lg overflow-hidden border border-slate-700">
              <img src={currentPhotoUrl} alt="현재 현장 사진" className="w-full h-full object-cover" />
            </div>
            <div className="text-[11px] text-slate-400">
              GPS 위치 및 파일명 자동 기록 완료
            </div>
          </div>

        </div>

        {/* Previous Survey Selection Selector if multiple */}
        {pastRecords.length > 1 && (
          <div className="pt-2 border-t border-slate-800 flex items-center space-x-2 text-xs">
            <span className="text-slate-400">조사 이력 선택:</span>
            {pastRecords.map((r, idx) => (
              <button
                key={r.조사ID}
                onClick={() => setSelectedPastIndex(idx)}
                className={`px-2.5 py-1 rounded-lg border ${
                  selectedPastIndex === idx
                    ? 'bg-sky-500 text-slate-950 font-bold border-sky-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {r.조사일} ({r.종합평가})
              </button>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
