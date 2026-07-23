'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { OpenSpace, SurveyRecord } from '@/types';
import { X, MapPin, Calendar, Building, ShieldCheck, ClipboardCheck, Navigation, FileText, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { generateSurveyPDFReport } from '@/lib/pdfExporter';

interface OpenSpaceDrawerProps {
  space: OpenSpace | null;
  onClose: () => void;
  recentSurveyRecord?: SurveyRecord;
  onOpenPhotoComparison?: () => void;
}

export function OpenSpaceDrawer({
  space,
  onClose,
  recentSurveyRecord,
  onOpenPhotoComparison,
}: OpenSpaceDrawerProps) {
  const [showNavModal, setShowNavModal] = useState(false);

  if (!space) return null;

  const handleKakaoNavi = () => {
    window.open(`https://map.kakao.com/link/to/${encodeURIComponent(space.건물명)},${space.위도},${space.경도}`, '_blank');
  };

  const handleNaverNavi = () => {
    window.open(`https://map.naver.com/v5/search/${encodeURIComponent(space.주소)}`, '_blank');
  };

  const handlePDFExport = () => {
    generateSurveyPDFReport(space, recentSurveyRecord);
  };

  return (
    <div className="fixed inset-x-0 bottom-16 md:bottom-4 md:right-4 md:left-auto md:w-[450px] z-20 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 max-h-[80vh] flex flex-col">
      
      {/* Drawer Header */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex items-start justify-between">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              space.조사상태 === '조사완료' 
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                : space.조사상태 === '문제있음'
                ? 'bg-rose-950 text-rose-400 border border-rose-800'
                : 'bg-amber-950 text-amber-400 border border-amber-800'
            }`}>
              {space.조사상태}
            </span>
            <span className="text-xs text-slate-400 font-mono">ID: {space.id}</span>
          </div>
          <h2 className="text-lg font-bold text-white leading-snug">{space.건물명}</h2>
          <p className="text-xs text-slate-400 flex items-center space-x-1 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{space.주소}</span>
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Body */}
      <div className="p-4 overflow-y-auto space-y-4 text-xs text-slate-300 divide-y divide-slate-800">
        
        {/* Open Space Preview Image */}
        {space.사진URL && (
          <div className="relative h-44 rounded-xl overflow-hidden group border border-slate-700/60">
            <img
              src={space.사진URL}
              alt={space.건물명}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {recentSurveyRecord && onOpenPhotoComparison && (
              <button
                onClick={onOpenPhotoComparison}
                className="absolute bottom-2 right-2 px-2.5 py-1 bg-slate-900/90 text-sky-400 rounded-lg text-xs font-semibold border border-slate-700 backdrop-blur-md flex items-center space-x-1 hover:bg-slate-800"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>이전 vs 현재 사진 비교</span>
              </button>
            )}
          </div>
        )}

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 gap-3 pt-3">
          <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50">
            <div className="text-[11px] text-slate-400 font-medium">공개공지 면적</div>
            <div className="text-sm font-bold text-sky-400">{space.공개공지면적.toLocaleString()} ㎡</div>
          </div>
          <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50">
            <div className="text-[11px] text-slate-400 font-medium">최근 조사일</div>
            <div className="text-sm font-bold text-slate-200">{space.최근조사일 || '미조사'}</div>
          </div>
          <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50">
            <div className="text-[11px] text-slate-400 font-medium">지정 일자</div>
            <div className="text-xs font-semibold text-slate-300">{space.지정일}</div>
          </div>
          <div className="bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50">
            <div className="text-[11px] text-slate-400 font-medium">관리 기관</div>
            <div className="text-xs font-semibold text-slate-300">{space.관리기관}</div>
          </div>
        </div>

        {/* Recent Survey Summary / Memo */}
        <div className="pt-3 space-y-1.5">
          <div className="font-semibold text-slate-200 flex items-center justify-between">
            <span>기존 조사 메모 및 특이사항</span>
            {recentSurveyRecord && (
              <span className="text-[11px] text-sky-400 font-normal">종합평가: {recentSurveyRecord.종합평가}</span>
            )}
          </div>
          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/40 text-slate-300 leading-relaxed">
            {space.메모 || '등록된 특이사항 메모가 없습니다.'}
          </div>
        </div>

      </div>

      {/* Drawer Footer Actions */}
      <div className="p-3 bg-slate-800/90 border-t border-slate-700 flex items-center space-x-2">
        <Link
          href={`/survey/${space.id}`}
          className="flex-1 py-2.5 px-4 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 flex items-center justify-center space-x-1.5 transition-all"
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>현장 조사하기</span>
        </Link>

        <button
          onClick={() => setShowNavModal(!showNavModal)}
          className="py-2.5 px-3 bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold text-xs rounded-xl flex items-center space-x-1 transition-colors"
          title="길찾기"
        >
          <Navigation className="w-4 h-4 text-emerald-400" />
          <span>길찾기</span>
        </button>

        <button
          onClick={handlePDFExport}
          className="py-2.5 px-3 bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold text-xs rounded-xl flex items-center space-x-1 transition-colors"
          title="PDF 보고서 생성"
        >
          <FileText className="w-4 h-4 text-amber-400" />
          <span>PDF</span>
        </button>
      </div>

      {/* Directions Popup Modal */}
      {showNavModal && (
        <div className="p-3 bg-slate-900 border-t border-slate-700 flex items-center justify-around">
          <button
            onClick={handleNaverNavi}
            className="flex-1 mr-1.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center justify-center space-x-1"
          >
            <span>네이버 지도 길찾기</span>
            <ExternalLink className="w-3 h-3" />
          </button>
          <button
            onClick={handleKakaoNavi}
            className="flex-1 ml-1.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg flex items-center justify-center space-x-1"
          >
            <span>카카오 맵 길찾기</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}

    </div>
  );
}
