import { OpenSpace, SurveyRecord, User, Notice } from '@/types';
import { getStoredConfig } from './offlineStorage';

export interface GasApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

export const syncSurveyRecordToGAS = async (record: SurveyRecord): Promise<GasApiResponse> => {
  const config = getStoredConfig();
  if (!config.gasWebAppUrl) {
    return {
      success: true,
      message: 'GAS 웹앱 URL이 설정되지 않아 로컬 저장소에 임시 저장되었습니다. (설정 메뉴에서 Google Apps Script URL을 연동할 수 있습니다.)',
    };
  }

  try {
    const response = await fetch(config.gasWebAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'saveSurveyRecord',
        payload: record,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }

    const resJson = await response.json();
    return resJson;
  } catch (error: any) {
    console.warn('GAS Sync Network Warning:', error);
    return {
      success: false,
      message: `Google Sheets 동기화 중 오류 발생: ${error.message || '네트워크 문제'}. 로컬에 오프라인 저장되었습니다.`,
    };
  }
};

export const fetchOpenSpacesFromGAS = async (): Promise<GasApiResponse<OpenSpace[]>> => {
  const config = getStoredConfig();
  if (!config.gasWebAppUrl) {
    return { success: false, message: 'GAS URL 미설정' };
  }

  try {
    const response = await fetch(`${config.gasWebAppUrl}?action=getOpenSpaces`);
    if (!response.ok) throw new Error('Response not OK');
    const data = await response.json();
    return { success: true, data: data.data };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};

// Full Google Apps Script Code template for Google Sheets & Drive backend setup
export const SAMPLE_GOOGLE_APPS_SCRIPT = `/**
 * 부산진구 공개공지 현장조사 및 관리 시스템 - Google Apps Script (Code.gs)
 * Google Sheets DB & Google Drive 사진 저장 백엔드 API
 */

function doGet(e) {
  var action = e.parameter.action;
  if (action === 'getOpenSpaces') {
    return fetchSheetData('공개공지');
  } else if (action === 'getSurveyRecords') {
    return fetchSheetData('조사기록');
  } else if (action === 'getNotices') {
    return fetchSheetData('공지사항');
  }
  return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Busanjin OpenSpace GAS API Connected" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var action = data.action;
    var payload = data.payload;

    if (action === 'saveSurveyRecord') {
      return saveSurveyRecordToSheet(payload);
    } else if (action === 'saveOpenSpace') {
      return saveOpenSpaceToSheet(payload);
    }

    return responseJSON({ success: false, message: "Unknown action" });
  } catch (err) {
    return responseJSON({ success: false, message: err.toString() });
  }
}

function saveSurveyRecordToSheet(record) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var surveySheet = ss.getSheetByName('조사기록') || ss.insertSheet('조사기록');
  var spaceSheet = ss.getSheetByName('공개공지') || ss.insertSheet('공개공지');

  // 사진 저장 (Google Drive 폴더)
  var photoUrls = [];
  if (record.사진 && record.사진.length > 0) {
    var folder = getOrCreateDriveFolder('부산진구_공개공지_조사사진');
    for (var i = 0; i < record.사진.length; i++) {
      var photo = record.사진[i];
      if (photo.url && photo.url.indexOf('data:image') === 0) {
        var base64Data = photo.url.split(',')[1];
        var decoded = Utilities.base64Decode(base64Data);
        var blob = Utilities.newBlob(decoded, 'image/jpeg', record.공개공지ID + '_' + record.조사일 + '_' + i + '.jpg');
        var file = folder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        photoUrls.push(file.getUrl());
      } else {
        photoUrls.push(photo.url);
      }
    }
  }

  // 조사기록 Sheet 행 추가
  surveySheet.appendRow([
    record.조사ID,
    record.공개공지ID,
    record.조사자,
    record.조사일,
    record.GPS,
    JSON.stringify(record.접근성),
    JSON.stringify(record.시설),
    JSON.stringify(record.관리상태),
    JSON.stringify(record.이용현황),
    record.종합평가,
    record.특이사항,
    record.개선의견,
    record.민원사항,
    JSON.stringify(photoUrls)
  ]);

  // 공개공지 Sheet 상태 업데이트
  var data = spaceSheet.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (data[r][0] == record.공개공지ID) {
      var status = (record.종합평가 === '미흡' || record.종합평가 === '개선 필요') ? '문제있음' : '조사완료';
      spaceSheet.getRange(r + 1, 10).setValue(record.조사일); // 최근조사일
      spaceSheet.getRange(r + 1, 11).setValue(status); // 조사상태
      if (record.특이사항) spaceSheet.getRange(r + 1, 12).setValue(record.특이사항); // 메모
      break;
    }
  }

  return responseJSON({ success: true, message: "Saved to Google Sheets & Drive" });
}

function fetchSheetData(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return responseJSON({ success: true, data: [] });
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0];
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = rows[i][j];
    }
    result.push(obj);
  }
  return responseJSON({ success: true, data: result });
}

function getOrCreateDriveFolder(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function responseJSON(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
