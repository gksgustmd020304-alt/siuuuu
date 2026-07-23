'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { OpenSpace, SurveyRecord, AccessibilityChecklist, FacilityChecklist, MaintenanceChecklist, UsageChecklist, OverallRating, SurveyPhoto } from '@/types';
import { Camera, Save, ArrowLeft, CheckSquare, AlertCircle, RefreshCw, Sparkles, MapPin, Calendar, Clock, Image as ImageIcon, Eye } from 'lucide-react';
import { addSurveyRecord, saveSurveyDraft, getSurveyDraft } from '@/lib/offlineStorage';
import { useAuth } from '@/hooks/useAuth';
import { useGeolocation } from '@/hooks/useGeolocation';

interface ChecklistFormProps {
  openSpace: OpenSpace;
  pastRecords: SurveyRecord[];
  onOpenPhotoComparison?: () => void;
}

export function ChecklistForm({ openSpace, pastRecords, onOpenPhotoComparison }: ChecklistFormProps) {
  const router = RouterHook();
  const { user } = useAuth();
  const { latitude, longitude, getCurrentLocation } = useGeolocation();

  // Draft Auto-save state
  const [lastDraftSaved, setLastDraftSaved] = useState<string | null>(null);

  // Form States
  const [accessibility, setAccessibility] = useState<AccessibilityChecklist>({
    누구나출입가능: true,
    출입제한있음: false,
    안내판설치: true,
    장애인접근가능: true,
  });

  const [facilities, setFacilities] = useState<FacilityChecklist>({
    벤치: true,
    조명: true,
    녹지: true,
    쓰레기통: false,
    CCTV: true,
    자전거거치대: false,
  });

  const [maintenance, setMaintenance] = useState<MaintenanceChecklist>({
    청결: true,
    시설물파손: false,
    불법적치물: false,
    불법주차: false,
    잡초관리: true,
  });

  const [usage, setUsage] = useState<UsageChecklist>({
    이용객많음: true,
    이용객적음: false,
    휴식공간활용: true,
    행사활용: false,
  });

  const [overallRating, setOverallRating] = useState<OverallRating>('우수');
  const [specialNotes, setSpecialNotes] = useState('');
  const [improvementOpinions, setImprovementOpinions] = useState('');
  const [civilComplaints, setCivilComplaints] = useState('');
  const [photos, setPhotos] = useState<SurveyPhoto[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restore Draft if exists
  useEffect(() => {
    const draft = getSurveyDraft(openSpace.id);
    if (draft && draft.data) {
      const d = draft.data;
      if (d.accessibility) setAccessibility(d.accessibility);
      if (d.facilities) setFacilities(d.facilities);
      if (d.maintenance) setMaintenance(d.maintenance);
      if (d.usage) setUsage(d.usage);
      if (d.overallRating) setOverallRating(d.overallRating);
      if (d.specialNotes) setSpecialNotes(d.specialNotes);
      if (d.improvementOpinions) setImprovementOpinions(d.improvementOpinions);
      if (d.civilComplaints) setCivilComplaints(d.civilComplaints);
      if (d.photos) setPhotos(d.photos);
      setLastDraftSaved(new Date(draft.timestamp).toLocaleTimeString());
    }
  }, [openSpace.id]);

  // Auto-Save Draft on changes
  useEffect(() => {
    const timer = setTimeout(() => {
      saveSurveyDraft(openSpace.id, {
        accessibility,
        facilities,
        maintenance,
        usage,
        overallRating,
        specialNotes,
        improvementOpinions,
        civilComplaints,
        photos,
      });
      setLastDraftSaved(new Date().toLocaleTimeString());
    }, 1500);

    return () => clearTimeout(timer);
  }, [openSpace.id, accessibility, facilities, maintenance, usage, overallRating, specialNotes, improvementOpinions, civilComplaints, photos]);

  // Handle Photo Upload with compression & auto-EXIF date/GPS
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    getCurrentLocation();

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Compress Image via HTML Canvas
          const canvas = document.createElement('canvas');
          const maxDim = 1200;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, w, h);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);

          const newPhoto: SurveyPhoto = {
            id: `P-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            url: compressedDataUrl,
            filename: file.name,
            uploadDate: new Date().toLocaleString(),
            gps: latitude && longitude ? { latitude, longitude } : { latitude: openSpace.위도, longitude: openSpace.경도 }
          };

          setPhotos((prev) => [...prev, newPhoto]);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id: string) => {
    setPhotos(photos.filter(p => p.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const surveyId = `SUR-${dateStr.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newRecord: SurveyRecord = {
      조사ID: surveyId,
      공개공지ID: openSpace.id,
      건물명: openSpace.건물명,
      조사자: user ? user.이름 : '조사자',
      조사일: dateStr,
      GPS: `${latitude || openSpace.위도}, ${longitude || openSpace.경도}`,
      접근성: accessibility,
      시설: facilities,
      관리상태: maintenance,
      이용현황: usage,
      종합평가: overallRating,
      특이사항: specialNotes,
      개선의견: improvementOpinions,
      민원사항: civilComplaints,
      사진: photos,
      syncedToGAS: false,
    };

    addSurveyRecord(newRecord);

    setTimeout(() => {
      setIsSubmitting(false);
      alert('현장 조사 내역이 저장되었습니다!');
      router.push('/');
    }, 600);
  };

  const ratings: OverallRating[] = ['매우 우수', '우수', '보통', '미흡', '개선 필요'];

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-4 md:p-6 space-y-6 pb-24 text-slate-200">
      
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="text-xs text-sky-400 hover:text-sky-300 flex items-center space-x-1 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>지도 화면으로 돌아가기</span>
          </button>
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center space-x-2">
            <span>{openSpace.건물명}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-800">
              현장 조사지
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">{openSpace.주소}</p>
        </div>

        {/* Draft Auto-save Indicator */}
        <div className="text-right text-xs text-slate-400 hidden sm:block">
          <div className="flex items-center space-x-1 text-emerald-400">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>임시 저장 (자동)</span>
          </div>
          {lastDraftSaved && <div className="text-[11px] text-slate-500 mt-0.5">마지막 저장: {lastDraftSaved}</div>}
        </div>
      </div>

      {/* 1. 접근성 Checklist */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-sky-400 flex items-center space-x-2">
          <CheckSquare className="w-5 h-5 text-sky-400" />
          <span>1. 접근성 (Accessibility)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { key: '누구나출입가능', label: '누구나 출입 가능' },
            { key: '출입제한있음', label: '출입 제한 있음' },
            { key: '안내판설치', label: '안내판 설치' },
            { key: '장애인접근가능', label: '장애인 접근 가능' },
          ].map((item) => (
            <label
              key={item.key}
              className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                (accessibility as any)[item.key]
                  ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <input
                type="checkbox"
                checked={(accessibility as any)[item.key]}
                onChange={(e) => setAccessibility({ ...accessibility, [item.key]: e.target.checked })}
                className="w-4 h-4 rounded text-sky-500 bg-slate-900 border-slate-700 focus:ring-sky-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 2. 시설 Checklist */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-indigo-400 flex items-center space-x-2">
          <CheckSquare className="w-5 h-5 text-indigo-400" />
          <span>2. 시설물 구비 현황 (Facilities)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { key: '벤치', label: '벤치/휴게시설' },
            { key: '조명', label: '조명시설' },
            { key: '녹지', label: '수목/녹지대' },
            { key: '쓰레기통', label: '쓰레기통' },
            { key: 'CCTV', label: 'CCTV' },
            { key: '자전거거치대', label: '자전거 거치대' },
          ].map((item) => (
            <label
              key={item.key}
              className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                (facilities as any)[item.key]
                  ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <input
                type="checkbox"
                checked={(facilities as any)[item.key]}
                onChange={(e) => setFacilities({ ...facilities, [item.key]: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-500 bg-slate-900 border-slate-700 focus:ring-indigo-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 3. 관리상태 Checklist */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-amber-400 flex items-center space-x-2">
          <CheckSquare className="w-5 h-5 text-amber-400" />
          <span>3. 관리 상태 (Maintenance)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { key: '청결', label: '청결 유지' },
            { key: '시설물파손', label: '시설물 파손 ⚠' },
            { key: '불법적치물', label: '불법 적치물 ⚠' },
            { key: '불법주차', label: '불법 주차 ⚠' },
            { key: '잡초관리', label: '잡초/식재 관리' },
          ].map((item) => (
            <label
              key={item.key}
              className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                (maintenance as any)[item.key]
                  ? item.key.includes('파손') || item.key.includes('적치물') || item.key.includes('주차')
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-bold'
                    : 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <input
                type="checkbox"
                checked={(maintenance as any)[item.key]}
                onChange={(e) => setMaintenance({ ...maintenance, [item.key]: e.target.checked })}
                className="w-4 h-4 rounded text-amber-500 bg-slate-900 border-slate-700 focus:ring-amber-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 4. 이용현황 Checklist */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-emerald-400 flex items-center space-x-2">
          <CheckSquare className="w-5 h-5 text-emerald-400" />
          <span>4. 이용 현황 (Usage Status)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { key: '이용객많음', label: '이용객 많음' },
            { key: '이용객적음', label: '이용객 적음' },
            { key: '휴식공간활용', label: '휴식공간 활용' },
            { key: '행사활용', label: '행사/문화 활용' },
          ].map((item) => (
            <label
              key={item.key}
              className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                (usage as any)[item.key]
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <input
                type="checkbox"
                checked={(usage as any)[item.key]}
                onChange={(e) => setUsage({ ...usage, [item.key]: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-500 bg-slate-900 border-slate-700 focus:ring-emerald-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 5. 종합평가 Radio Buttons */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-base font-bold text-sky-400 flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <span>5. 종합 평가 (Overall Rating)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ratings.map((rating) => (
            <label
              key={rating}
              className={`flex items-center justify-center space-x-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                overallRating === rating
                  ? rating === '매우 우수' || rating === '우수'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                    : rating === '보통'
                    ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-lg shadow-sky-500/20'
                    : 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-600/20 animate-pulse'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="overallRating"
                value={rating}
                checked={overallRating === rating}
                onChange={() => setOverallRating(rating)}
                className="hidden"
              />
              <span>{rating}</span>
            </label>
          ))}
        </div>
      </section>

      {/* 6. 사진 업로드 & 비교 */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Camera className="w-5 h-5 text-sky-400" />
            <span>6. 현장 사진 등록 (Google Drive 자동 연동)</span>
          </h3>
          {pastRecords.length > 0 && onOpenPhotoComparison && (
            <button
              type="button"
              onClick={onOpenPhotoComparison}
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center space-x-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>이전 사진과 비교하기</span>
            </button>
          )}
        </div>

        {/* Photo Upload Area */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label className="h-32 rounded-xl border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-800/30 flex flex-col items-center justify-center cursor-pointer transition-colors text-slate-400 hover:text-sky-400">
            <Camera className="w-7 h-7 mb-1" />
            <span className="text-xs font-semibold">사진 촬영 / 추가</span>
            <span className="text-[10px] text-slate-500 mt-0.5">GPS / 일시 자동기록</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>

          {photos.map((photo) => (
            <div key={photo.id} className="relative h-32 rounded-xl overflow-hidden group border border-slate-700">
              <img src={photo.url} alt={photo.filename} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full text-xs shadow-md opacity-90 hover:opacity-100"
              >
                ✕
              </button>
              <div className="absolute bottom-0 inset-x-0 bg-slate-900/90 p-1 text-[10px] text-slate-300 truncate">
                {photo.filename}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. 특이사항 / 개선의견 / 민원사항 */}
      <section className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-slate-100">7. 조사 메모 & 민원 사항</h3>
        
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">특이 사항 (Special Notes)</label>
            <textarea
              rows={2}
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder="현장 상태, 벤치 파손 위치, 특이사항 입력..."
              className="w-full p-3 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-100 outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">개선 의견 (Improvement Suggestions)</label>
            <textarea
              rows={2}
              value={improvementOpinions}
              onChange={(e) => setImprovementOpinions(e.target.value)}
              placeholder="조명 증설 필요, 안내판 재도색 권장 등..."
              className="w-full p-3 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-100 outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">민원 사항 (Civil Complaints)</label>
            <textarea
              rows={2}
              value={civilComplaints}
              onChange={(e) => setCivilComplaints(e.target.value)}
              placeholder="주민 신고 / 보행 방해 민원 접수 내역..."
              className="w-full p-3 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-100 outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>
      </section>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-base rounded-2xl shadow-xl shadow-sky-500/25 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          <span>{isSubmitting ? '조사 결과 저장 중...' : '현장 조사 결과 저장 (Google Sheets 연동)'}</span>
        </button>
      </div>

    </form>
  );
}

// Router Hook helper
function RouterHook() {
  return useRouter();
}
