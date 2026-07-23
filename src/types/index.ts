// Busanjin-gu Open Space Management System Types

export type SurveyStatus = '미조사' | '조사완료' | '문제있음';

export type OverallRating = '매우 우수' | '우수' | '보통' | '미흡' | '개선 필요';

export type UserRole = 'admin' | 'surveyor';

export interface OpenSpace {
  id: string;
  건물명: string;
  주소: string;
  위도: number;
  경도: number;
  공개공지면적: number; // ㎡
  지정일: string; // YYYY-MM-DD
  관리기관: string;
  사진URL: string;
  최근조사일: string; // YYYY-MM-DD
  조사상태: SurveyStatus;
  메모?: string;
}

export interface AccessibilityChecklist {
  누구나출입가능: boolean;
  출입제한있음: boolean;
  안내판설치: boolean;
  장애인접근가능: boolean;
}

export interface FacilityChecklist {
  벤치: boolean;
  조명: boolean;
  녹지: boolean;
  쓰레기통: boolean;
  CCTV: boolean;
  자전거거치대: boolean;
}

export interface MaintenanceChecklist {
  청결: boolean;
  시설물파손: boolean;
  불법적치물: boolean;
  불법주차: boolean;
  잡초관리: boolean;
}

export interface UsageChecklist {
  이용객많음: boolean;
  이용객적음: boolean;
  휴식공간활용: boolean;
  행사활용: boolean;
}

export interface SurveyPhoto {
  id: string;
  url: string;
  filename: string;
  uploadDate: string;
  gps?: {
    latitude: number;
    longitude: number;
  };
}

export interface SurveyRecord {
  조사ID: string;
  공개공지ID: string;
  건물명?: string;
  조사자: string;
  조사일: string;
  GPS: string; // "위도, 경도"
  접근성: AccessibilityChecklist;
  시설: FacilityChecklist;
  관리상태: MaintenanceChecklist;
  이용현황: UsageChecklist;
  종합평가: OverallRating;
  특이사항: string;
  개선의견: string;
  민원사항: string;
  사진: SurveyPhoto[];
  syncedToGAS?: boolean;
}

export interface User {
  id: string;
  이름: string;
  소속: string;
  권한: UserRole;
  이메일: string;
}

export interface Notice {
  id: string;
  제목: string;
  내용: string;
  작성일: string;
  작성자: string;
}

export interface SystemConfig {
  kakaoAppKey: string;
  naverClientId: string;
  gasWebAppUrl: string;
  preferredMapProvider: 'kakao' | 'naver' | 'auto';
}
