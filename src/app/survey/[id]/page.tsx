'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChecklistForm } from '@/components/survey/ChecklistForm';
import { PhotoComparisonModal } from '@/components/survey/PhotoComparisonModal';
import { OpenSpace, SurveyRecord } from '@/types';
import { getStoredOpenSpaces, getStoredSurveyRecords } from '@/lib/offlineStorage';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function SurveyPage() {
  const params = useParams();
  const router = useRouter();
  const spaceId = params.id as string;

  const [space, setSpace] = useState<OpenSpace | null>(null);
  const [pastRecords, setPastRecords] = useState<SurveyRecord[]>([]);
  const [isPhotoComparisonOpen, setIsPhotoComparisonOpen] = useState(false);

  useEffect(() => {
    const spaces = getStoredOpenSpaces();
    const target = spaces.find((s) => s.id === spaceId);
    if (target) {
      setSpace(target);
    }
    const records = getStoredSurveyRecords().filter((r) => r.공개공지ID === spaceId);
    setPastRecords(records);
  }, [spaceId]);

  if (!space) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center text-slate-300">
        <AlertCircle className="w-12 h-12 text-amber-400 mb-3" />
        <h2 className="text-lg font-bold text-white mb-2">공개공지 정보를 찾을 수 없습니다.</h2>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 bg-sky-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>메인 지도로 이동</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-6">
      <ChecklistForm
        openSpace={space}
        pastRecords={pastRecords}
        onOpenPhotoComparison={() => setIsPhotoComparisonOpen(true)}
      />

      {isPhotoComparisonOpen && (
        <PhotoComparisonModal
          openSpace={space}
          pastRecords={pastRecords}
          onClose={() => setIsPhotoComparisonOpen(false)}
        />
      )}
    </div>
  );
}
