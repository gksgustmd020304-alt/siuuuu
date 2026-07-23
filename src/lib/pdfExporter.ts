import { OpenSpace, SurveyRecord } from '@/types';

export const generateSurveyPDFReport = (openSpace: OpenSpace, record?: SurveyRecord) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('팝업 창이 블록되었습니다. 팝업 허용 후 다시 시도해 주세요.');
    return;
  }

  const today = record ? record.조사일 : new Date().toISOString().split('T')[0];
  const inspector = record ? record.조사자 : '담당 조사원';
  const rating = record ? record.종합평가 : openSpace.조사상태;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="ko">
    <head>
      <meta charset="UTF-8">
      <title>부산진구 공개공지 현장조사 보고서 - ${openSpace.건물명}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: 'Pretendard', 'Malgun Gothic', sans-serif; color: #1e293b; line-height: 1.5; margin: 0; padding: 20px; }
        .header { text-align: center; border-bottom: 3px double #0284c7; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { font-size: 24px; color: #0f172a; margin: 0 0 5px 0; letter-spacing: -0.5px; }
        .header p { font-size: 13px; color: #64748b; margin: 0; }
        .badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-weight: bold; font-size: 12px; }
        .bg-success { background-color: #dcfce7; color: #166534; }
        .bg-danger { background-color: #fee2e2; color: #991b1b; }
        .bg-warning { background-color: #fef3c7; color: #92400e; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
        th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
        th { background-color: #f1f5f9; color: #334155; font-weight: 600; width: 22%; }
        .section-title { font-size: 16px; font-weight: 700; color: #0284c7; border-left: 4px solid #0284c7; padding-left: 10px; margin: 25px 0 10px 0; }
        .grid-checklist { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; font-size: 13px; }
        .check-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 12px; display: flex; justify-content: space-between; }
        .checked { color: #0284c7; font-weight: bold; }
        .unchecked { color: #94a3b8; }
        .photo-gallery { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 10px; }
        .photo-card { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; text-align: center; }
        .photo-card img { width: 100%; height: 180px; object-fit: cover; }
        .photo-caption { font-size: 11px; color: #64748b; padding: 4px; background: #fafafa; }
        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        @media print {
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="margin-bottom: 15px; text-align: right;">
        <button onclick="window.print()" style="padding: 8px 16px; background: #0284c7; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">🖨️ PDF / 인쇄 출력</button>
      </div>

      <div class="header">
        <h1>부산진구 공개공지 현장조사 보고서</h1>
        <p>부산광역시 부산진구 도시건축 관리시스템 (Busanjin Open Space Inspection)</p>
      </div>

      <div class="section-title">1. 공개공지 기본 정보</div>
      <table>
        <tr>
          <th>건물명</th>
          <td><strong>${openSpace.건물명}</strong></td>
          <th>고유 ID</th>
          <td>${openSpace.id}</td>
        </tr>
        <tr>
          <th>소재지 주소</th>
          <td colspan="3">${openSpace.주소}</td>
        </tr>
        <tr>
          <th>공개공지 면적</th>
          <td>${openSpace.공개공지면적.toLocaleString()} ㎡</td>
          <th>지정일자</th>
          <td>${openSpace.지정일}</td>
        </tr>
        <tr>
          <th>관리기관</th>
          <td>${openSpace.관리기관}</td>
          <th>최근 조사일</th>
          <td>${openSpace.최근조사일}</td>
        </tr>
        <tr>
          <th>현재 조사상태</th>
          <td colspan="3">
            <span class="badge ${openSpace.조사상태 === '조사완료' ? 'bg-success' : openSpace.조사상태 === '문제있음' ? 'bg-danger' : 'bg-warning'}">
              ${openSpace.조사상태}
            </span>
          </td>
        </tr>
      </table>

      ${record ? `
      <div class="section-title">2. 현장 조사 상세 결과</div>
      <table>
        <tr>
          <th>조사 ID</th>
          <td>${record.조사ID}</td>
          <th>조사 일시</th>
          <td>${record.조사일}</td>
        </tr>
        <tr>
          <th>조사자</th>
          <td>${record.조사자}</td>
          <th>GPS 위치</th>
          <td>${record.GPS}</td>
        </tr>
        <tr>
          <th>종합 평가</th>
          <td colspan="3">
            <strong style="font-size: 14px; color: #0369a1;">[ ${record.종합평가} ]</strong>
          </td>
        </tr>
      </table>

      <div class="section-title">3. 영역별 체크리스트 평가</div>
      <div style="margin-bottom: 15px;">
        <h4 style="margin: 5px 0; color: #334155; font-size: 13px;">가. 접근성 점검</h4>
        <div class="grid-checklist">
          <div class="check-item"><span>누구나 출입 가능</span> <span class="${record.접근성.누구나출입가능 ? 'checked' : 'unchecked'}">${record.접근성.누구나출입가능 ? '✓ 양호' : '✗ 해당없음'}</span></div>
          <div class="check-item"><span>출입 제한/장애물</span> <span class="${record.접근성.출입제한있음 ? 'checked' : 'unchecked'}">${record.접근성.출입제한있음 ? '⚠ 제한있음' : '✓ 양호'}</span></div>
          <div class="check-item"><span>안내판 설치여부</span> <span class="${record.접근성.안내판설치 ? 'checked' : 'unchecked'}">${record.접근성.안내판설치 ? '✓ 설치됨' : '✗ 미설치'}</span></div>
          <div class="check-item"><span>장애인 접근성</span> <span class="${record.접근성.장애인접근가능 ? 'checked' : 'unchecked'}">${record.접근성.장애인접근가능 ? '✓ 가능' : '✗ 불가'}</span></div>
        </div>
      </div>

      <div style="margin-bottom: 15px;">
        <h4 style="margin: 5px 0; color: #334155; font-size: 13px;">나. 시설물 구비 현황</h4>
        <div class="grid-checklist">
          <div class="check-item"><span>벤치 / 휴게시설</span> <span class="${record.시설.벤치 ? 'checked' : 'unchecked'}">${record.시설.벤치 ? '✓ 구비' : '✗ 없음'}</span></div>
          <div class="check-item"><span>야간 조명시설</span> <span class="${record.시설.조명 ? 'checked' : 'unchecked'}">${record.시설.조명 ? '✓ 구비' : '✗ 없음'}</span></div>
          <div class="check-item"><span>수목 / 녹지대</span> <span class="${record.시설.녹지 ? 'checked' : 'unchecked'}">${record.시설.녹지 ? '✓ 조성' : '✗ 미조성'}</span></div>
          <div class="check-item"><span>쓰레기통</span> <span class="${record.시설.쓰레기통 ? 'checked' : 'unchecked'}">${record.시설.쓰레기통 ? '✓ 구비' : '✗ 없음'}</span></div>
          <div class="check-item"><span>방범 CCTV</span> <span class="${record.시설.CCTV ? 'checked' : 'unchecked'}">${record.시설.CCTV ? '✓ 설치' : '✗ 미설치'}</span></div>
          <div class="check-item"><span>자전거 거치대</span> <span class="${record.시설.자전거거치대 ? 'checked' : 'unchecked'}">${record.시설.자전거거치대 ? '✓ 구비' : '✗ 없음'}</span></div>
        </div>
      </div>

      <div style="margin-bottom: 15px;">
        <h4 style="margin: 5px 0; color: #334155; font-size: 13px;">다. 관리 및 이용 현황</h4>
        <div class="grid-checklist">
          <div class="check-item"><span>청결 상태</span> <span class="${record.관리상태.청결 ? 'checked' : 'unchecked'}">${record.관리상태.청결 ? '✓ 청결함' : '⚠ 불량'}</span></div>
          <div class="check-item"><span>시설물 파손</span> <span class="${record.관리상태.시설물파손 ? 'checked' : 'unchecked'}">${record.관리상태.시설물파손 ? '⚠ 파손발견' : '✓ 양호'}</span></div>
          <div class="check-item"><span>불법 적치물</span> <span class="${record.관리상태.불법적치물 ? 'checked' : 'unchecked'}">${record.관리상태.불법적치물 ? '⚠ 적치물발견' : '✓ 양호'}</span></div>
          <div class="check-item"><span>불법 주차</span> <span class="${record.관리상태.불법주차 ? 'checked' : 'unchecked'}">${record.관리상태.불법주차 ? '⚠ 불법주차발견' : '✓ 양호'}</span></div>
        </div>
      </div>

      <div class="section-title">4. 조사 의견 및 민원</div>
      <table>
        <tr>
          <th>특이사항</th>
          <td>${record.특이사항 || '없음'}</td>
        </tr>
        <tr>
          <th>개선의견</th>
          <td>${record.개선의견 || '없음'}</td>
        </tr>
        <tr>
          <th>민원사항</th>
          <td>${record.민원사항 || '없음'}</td>
        </tr>
      </table>

      ${record.사진 && record.사진.length > 0 ? `
      <div class="section-title">5. 현장 사진 증빙</div>
      <div class="photo-gallery">
        ${record.사진.map(p => `
          <div class="photo-card">
            <img src="${p.url}" alt="${p.filename}" />
            <div class="photo-caption">${p.filename} | ${p.uploadDate}</div>
          </div>
        `).join('')}
      </div>
      ` : ''}
      ` : `
      <p style="color: #64748b; font-style: italic;">※ 등록된 현장 조사 기록이 아직 없습니다.</p>
      `}

      <div class="footer">
        부산광역시 부산진구청 건축과 | 공개공지 현장조사 및 관리 시스템 보고서
      </div>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
