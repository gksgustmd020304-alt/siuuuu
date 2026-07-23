import { OpenSpace, SurveyRecord, User, Notice, SystemConfig, SurveyStatus } from '@/types';
import { initialOpenSpaces, initialSurveyRecords, initialUsers, initialNotices } from './mockData';

const OPEN_SPACES_KEY = 'busanjin_open_spaces_v1';
const SURVEY_RECORDS_KEY = 'busanjin_survey_records_v1';
const USERS_KEY = 'busanjin_users_v1';
const NOTICES_KEY = 'busanjin_notices_v1';
const CONFIG_KEY = 'busanjin_config_v1';
const DRAFT_SURVEY_PREFIX = 'busanjin_draft_survey_';

export const getStoredOpenSpaces = (): OpenSpace[] => {
  if (typeof window === 'undefined') return initialOpenSpaces;
  const saved = localStorage.getItem(OPEN_SPACES_KEY);
  if (!saved) {
    localStorage.setItem(OPEN_SPACES_KEY, JSON.stringify(initialOpenSpaces));
    return initialOpenSpaces;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return initialOpenSpaces;
  }
};

export const saveStoredOpenSpaces = (data: OpenSpace[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(OPEN_SPACES_KEY, JSON.stringify(data));
};

export const getStoredSurveyRecords = (): SurveyRecord[] => {
  if (typeof window === 'undefined') return initialSurveyRecords;
  const saved = localStorage.getItem(SURVEY_RECORDS_KEY);
  if (!saved) {
    localStorage.setItem(SURVEY_RECORDS_KEY, JSON.stringify(initialSurveyRecords));
    return initialSurveyRecords;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return initialSurveyRecords;
  }
};

export const saveStoredSurveyRecords = (data: SurveyRecord[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SURVEY_RECORDS_KEY, JSON.stringify(data));
};

export const addSurveyRecord = (record: SurveyRecord): { updatedSpaces: OpenSpace[], updatedRecords: SurveyRecord[] } => {
  const records = getStoredSurveyRecords();
  const spaces = getStoredOpenSpaces();

  // Add new record at beginning
  const newRecords = [record, ...records];
  saveStoredSurveyRecords(newRecords);

  // Update target open space's last survey date & status
  const updatedSpaces = spaces.map(space => {
    if (space.id === record.공개공지ID) {
      const newStatus: SurveyStatus = record.종합평가 === '미흡' || record.종합평가 === '개선 필요' 
        ? '문제있음' 
        : '조사완료';
      return {
        ...space,
        최근조사일: record.조사일,
        조사상태: newStatus,
        메모: record.특이사항 || space.메모
      };
    }
    return space;
  });
  saveStoredOpenSpaces(updatedSpaces);

  // Clear draft for this space
  clearSurveyDraft(record.공개공지ID);

  return { updatedSpaces, updatedRecords: newRecords };
};

export const getStoredUsers = (): User[] => {
  if (typeof window === 'undefined') return initialUsers;
  const saved = localStorage.getItem(USERS_KEY);
  if (!saved) {
    localStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
    return initialUsers;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return initialUsers;
  }
};

export const saveStoredUsers = (data: User[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(data));
};

export const getStoredNotices = (): Notice[] => {
  if (typeof window === 'undefined') return initialNotices;
  const saved = localStorage.getItem(NOTICES_KEY);
  if (!saved) {
    localStorage.setItem(NOTICES_KEY, JSON.stringify(initialNotices));
    return initialNotices;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return initialNotices;
  }
};

export const saveStoredNotices = (data: Notice[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(NOTICES_KEY, JSON.stringify(data));
};

export const getStoredConfig = (): SystemConfig => {
  const defaultConfig: SystemConfig = {
    kakaoAppKey: '',
    naverClientId: '',
    gasWebAppUrl: '',
    preferredMapProvider: 'auto',
  };
  if (typeof window === 'undefined') return defaultConfig;
  const saved = localStorage.getItem(CONFIG_KEY);
  if (!saved) return defaultConfig;
  try {
    return { ...defaultConfig, ...JSON.parse(saved) };
  } catch (e) {
    return defaultConfig;
  }
};

export const saveStoredConfig = (config: SystemConfig) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
};

// Auto-Draft saving & retrieving for survey form
export const saveSurveyDraft = (openSpaceId: string, draftData: any) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${DRAFT_SURVEY_PREFIX}${openSpaceId}`, JSON.stringify({
    timestamp: new Date().toISOString(),
    data: draftData,
  }));
};

export const getSurveyDraft = (openSpaceId: string): { timestamp: string; data: any } | null => {
  if (typeof window === 'undefined') return null;
  const saved = localStorage.getItem(`${DRAFT_SURVEY_PREFIX}${openSpaceId}`);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch (e) {
    return null;
  }
};

export const clearSurveyDraft = (openSpaceId: string) => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(`${DRAFT_SURVEY_PREFIX}${openSpaceId}`);
};
