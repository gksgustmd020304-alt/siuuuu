import { OpenSpace, SurveyRecord } from '@/types';

export const exportOpenSpacesToCSV = (openSpaces: OpenSpace[]) => {
  const headers = [
    '고유ID',
    '건물명',
    '주소',
    '위도',
    '경도',
    '공개공지면적(㎡)',
    '지정일',
    '관리기관',
    '최근조사일',
    '조사상태',
    '메모'
  ];

  const rows = openSpaces.map(space => [
    space.id,
    `"${space.건물명.replace(/"/g, '""')}"`,
    `"${space.주소.replace(/"/g, '""')}"`,
    space.위도,
    space.경도,
    space.공개공지면적,
    space.지정일,
    `"${space.관리기관.replace(/"/g, '""')}"`,
    space.최근조사일,
    space.조사상태,
    `"${(space.메모 || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  downloadCSV(csvContent, `부산진구_공개공지_현황_${getTodayString()}.csv`);
};

export const exportSurveyRecordsToCSV = (records: SurveyRecord[]) => {
  const headers = [
    '조사ID',
    '공개공지ID',
    '건물명',
    '조사자',
    '조사일',
    'GPS좌표',
    '종합평가',
    '접근성_누구나출입',
    '접근성_출입제한',
    '접근성_안내판',
    '접근성_장애인',
    '시설_벤치',
    '시설_조명',
    '시설_녹지',
    '시설_쓰레기통',
    '시설_CCTV',
    '시설_자전거거치대',
    '관리상태_청결',
    '관리상태_파손',
    '관리상태_적치물',
    '관리상태_불법주차',
    '관리상태_잡초',
    '이용현황_이용객많음',
    '이용현황_휴식활용',
    '특이사항',
    '개선의견',
    '민원사항'
  ];

  const rows = records.map(r => [
    r.조사ID,
    r.공개공지ID,
    `"${(r.건물명 || '').replace(/"/g, '""')}"`,
    `"${r.조사자.replace(/"/g, '""')}"`,
    r.조사일,
    `"${r.GPS}"`,
    r.종합평가,
    r.접근성.누구나출입가능 ? 'O' : 'X',
    r.접근성.출입제한있음 ? 'O' : 'X',
    r.접근성.안내판설치 ? 'O' : 'X',
    r.접근성.장애인접근가능 ? 'O' : 'X',
    r.시설.벤치 ? 'O' : 'X',
    r.시설.조명 ? 'O' : 'X',
    r.시설.녹지 ? 'O' : 'X',
    r.시설.쓰레기통 ? 'O' : 'X',
    r.시설.CCTV ? 'O' : 'X',
    r.시설.자전거거치대 ? 'O' : 'X',
    r.관리상태.청결 ? 'O' : 'X',
    r.관리상태.시설물파손 ? 'O' : 'X',
    r.관리상태.불법적치물 ? 'O' : 'X',
    r.관리상태.불법주차 ? 'O' : 'X',
    r.관리상태.잡초관리 ? 'O' : 'X',
    r.이용현황.이용객많음 ? 'O' : 'X',
    r.이용현황.휴식공간활용 ? 'O' : 'X',
    `"${(r.특이사항 || '').replace(/"/g, '""')}"`,
    `"${(r.개선의견 || '').replace(/"/g, '""')}"`,
    `"${(r.민원사항 || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  downloadCSV(csvContent, `부산진구_공개공지_조사기록_${getTodayString()}.csv`);
};

const downloadCSV = (content: string, filename: string) => {
  // UTF-8 BOM prefix for Korean Excel rendering
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const getTodayString = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
};
