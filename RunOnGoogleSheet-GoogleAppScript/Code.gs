/**
 * SuperEventLedger — Google Apps Script Backend
 * Supports:
 * 1. Direct Google Sheets 3-tab workflow (Nhân Vật, Lịch Sử, Tìm Kiếm Nhanh)
 * 2. HTML Sidebar for fast entry
 * 3. Token-protected JSON Sync API (doGet / doPost) for DevMode-SimulationLocal
 * 4. Unified JSON Export/Import & _DebugLog error reporting
 */

const SHEETS = {
  CHARACTERS: 'Nhân Vật',
  HISTORY: 'Lịch Sử',
  QUICK_SEARCH: 'Tìm Kiếm Nhanh',
  DEBUG: '_DebugLog'
};

const DIR_LABELS = {
  ME_TO_THEY: 'Tôi đi họ',
  THEY_TO_ME: 'Họ đi tôi'
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🧧 SuperEventLedger')
    .addItem('📝 Mở Sidebar Nhập Nhanh', 'showSidebar')
    .addItem('🔍 Cập nhật Tìm Kiếm Nhanh', 'renderQuickSearchOnSheet')
    .addItem('🔄 Đồng bộ lại bảng Nhân Vật', 'recomputeAllCharacters')
    .addSeparator()
    .addItem('📤 Xuất / Nhập JSON Backup', 'showJsonModal')
    .addItem('🔗 Cài đặt Mã Đồng Bộ API (Sync Token)', 'promptSetSyncToken')
    .addItem('🐞 Xem / Copy Báo Cáo Lỗi', 'showDebugModal')
    .addSeparator()
    .addItem('⚙️ Khởi tạo / Sửa cấu trúc Sheet', 'setupSheets')
    .addToUi();
}

function showSidebar() {
  try {
    const html = HtmlService.createHtmlOutputFromFile('Sidebar')
      .setTitle('Ghi nhận Phong bì / Quà')
      .setWidth(360);
    SpreadsheetApp.getUi().showSidebar(html);
  } catch (err) {
    logError_('showSidebar', err);
    SpreadsheetApp.getUi().alert('Lỗi mở Sidebar: ' + err.message);
  }
}

function showJsonModal() {
  try {
    const tmpl = HtmlService.createTemplateFromFile('JsonModal');
    tmpl.initialMode = 'json';
    const html = tmpl.evaluate().setWidth(620).setHeight(500);
    SpreadsheetApp.getUi().showModalDialog(html, '📤 Xuất / Nhập JSON Chuẩn Chung');
  } catch (err) {
    logError_('showJsonModal', err);
    SpreadsheetApp.getUi().alert('Lỗi mở hộp thoại JSON: ' + err.message);
  }
}

function showDebugModal() {
  try {
    const tmpl = HtmlService.createTemplateFromFile('JsonModal');
    tmpl.initialMode = 'debug';
    const html = tmpl.evaluate().setWidth(620).setHeight(500);
    SpreadsheetApp.getUi().showModalDialog(html, '🐞 Debug & Báo Cáo Lỗi Nhanh');
  } catch (err) {
    logError_('showDebugModal', err);
    SpreadsheetApp.getUi().alert('Lỗi mở Debug: ' + err.message);
  }
}

function promptSetSyncToken() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  const current = props.getProperty('SYNC_TOKEN') || '';
  const res = ui.prompt(
    'Cài đặt Mã Đồng Bộ API (SYNC_TOKEN)',
    'Nhập mã bí mật để kết nối từ Web HTML Local (hiện tại: ' + (current ? 'Đã cài' : 'Chưa cài') + '):',
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() === ui.Button.OK) {
    const token = String(res.getResponseText() || '').trim();
    if (!token) {
      ui.alert('Mã không được để trống.');
      return;
    }
    props.setProperty('SYNC_TOKEN', token);
    ui.alert('Đã lưu SYNC_TOKEN thành công! Hãy Deploy > New deployment (Web App) nếu chưa deploy.');
  }
}

function setupSheets() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Nhân Vật
    let charSheet = ss.getSheetByName(SHEETS.CHARACTERS);
    if (!charSheet) charSheet = ss.insertSheet(SHEETS.CHARACTERS);
    const charHeaders = [
      'ID', 'Tên', 'Quan hệ', 'Ghi chú / Biệt danh',
      'Tổng Tôi đi họ', 'Tổng Họ đi tôi', 'Chênh lệch',
      'Trạng thái cân bằng', 'Số lần GD', 'Cập nhật gần nhất'
    ];
    charSheet.getRange(1, 1, 1, charHeaders.length).setValues([charHeaders])
      .setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffffff');
    charSheet.setFrozenRows(1);
    charSheet.getRange('E2:G1000').setNumberFormat('#,##0" ₫"');

    // 2. Lịch Sử
    let histSheet = ss.getSheetByName(SHEETS.HISTORY);
    if (!histSheet) histSheet = ss.insertSheet(SHEETS.HISTORY);
    const histHeaders = [
      'Mã GD', 'Ngày', 'Mã NV', 'Tên', 'Quan hệ', 'Ghi chú NV',
      'Chiều', 'Dịp / Sự kiện', 'Hình thức', 'Mô tả quà',
      'Giá trị (VNĐ)', 'Ghi chú sự kiện', 'Timestamp chính xác', 'Bằng chứng / Ảnh', 'Gửi hộ / Nhóm'
    ];
    histSheet.getRange(1, 1, 1, histHeaders.length).setValues([histHeaders])
      .setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffffff');
    histSheet.setFrozenRows(1);
    histSheet.getRange('B2:B2000').setNumberFormat('yyyy-mm-dd');
    histSheet.getRange('K2:K2000').setNumberFormat('#,##0" ₫"');

    // Data Validations on Lịch Sử
    const dirRule = SpreadsheetApp.newDataValidation()
      .requireValueInList([DIR_LABELS.ME_TO_THEY, DIR_LABELS.THEY_TO_ME], true).build();
    const eventRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Đám cưới', 'Tân gia', 'Đầy tháng', 'Hiếu / Giỗ', 'Sinh nhật', 'Khác'], true).build();
    const giftRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Tiền mặt', 'Hiện vật'], true).build();
    histSheet.getRange('G2:G2000').setDataValidation(dirRule);
    histSheet.getRange('H2:H2000').setDataValidation(eventRule);
    histSheet.getRange('I2:I2000').setDataValidation(giftRule);

    // 3. Tìm Kiếm Nhanh
    let qsSheet = ss.getSheetByName(SHEETS.QUICK_SEARCH);
    if (!qsSheet) qsSheet = ss.insertSheet(SHEETS.QUICK_SEARCH);
    qsSheet.getRange('A1').setValue('🔍 TÌM KIẾM NHANH & GỢI Ý MỨC ĐI LẠI')
      .setFontSize(14).setFontWeight('bold');
    qsSheet.getRange('A3').setValue('Từ khóa (Tên/Quan hệ/Biệt danh):').setFontWeight('bold');
    qsSheet.getRange('B3').setBackground('#eff6ff').setBorder(true, true, true, true, false, false);
    qsSheet.getRange('D3').setValue('% Trượt giá:').setFontWeight('bold');
    if (qsSheet.getRange('E3').getValue() === '') qsSheet.getRange('E3').setValue(0);
    qsSheet.getRange('E3').setBackground('#eff6ff').setBorder(true, true, true, true, false, false);

    qsSheet.getRange('A4').setValue('Hoặc chọn nhanh Nhân Vật:').setFontWeight('bold');
    qsSheet.getRange('B4').setBackground('#eff6ff').setBorder(true, true, true, true, false, false);

    // 4. _DebugLog
    let dbgSheet = ss.getSheetByName(SHEETS.DEBUG);
    if (!dbgSheet) {
      dbgSheet = ss.insertSheet(SHEETS.DEBUG);
      dbgSheet.hideSheet();
    }
    dbgSheet.getRange(1, 1, 1, 5).setValues([['Timestamp', 'Hàm', 'Thông báo lỗi', 'Stack Trace', 'Dữ liệu tóm tắt']])
      .setFontWeight('bold');

    recomputeAllCharacters();
    SpreadsheetApp.getActiveSpreadsheet().toast('Đã khởi tạo cấu trúc 3 trang + _DebugLog thành công!', 'SuperEventLedger');
  } catch (err) {
    logError_('setupSheets', err);
    throw err;
  }
}

function onEdit(e) {
  if (!e || !e.range) return;
  try {
    const sheet = e.range.getSheet();
    const name = sheet.getName();
    if (name === SHEETS.HISTORY && e.range.getRow() >= 2) {
      recomputeAllCharacters();
      renderQuickSearchOnSheet();
    } else if (name === SHEETS.QUICK_SEARCH) {
      const a1 = e.range.getA1Notation();
      if (a1 === 'B3' || a1 === 'B4' || a1 === 'E3') {
        renderQuickSearchOnSheet();
      }
    }
  } catch (err) {
    logError_('onEdit', err);
  }
}

// ==========================================
// HELPERS & CORE DOMAIN LOGIC
// ==========================================

function removeVietnameseTones_(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function normalizeText_(str) {
  return String(str || '').trim().replace(/\s+/g, ' ');
}

function makePersonKey_(name, relation, alias) {
  return [
    removeVietnameseTones_(name),
    removeVietnameseTones_(relation),
    removeVietnameseTones_(alias || '')
  ].join('|');
}

function roundTo50k_(amount) {
  const num = Number(amount) || 0;
  if (num <= 0) return 0;
  return Math.round(num / 50000) * 50000;
}

function formatDateYmd_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(val).slice(0, 10);
}

function readAllData_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const charSheet = ss.getSheetByName(SHEETS.CHARACTERS);
  const histSheet = ss.getSheetByName(SHEETS.HISTORY);
  const qsSheet = ss.getSheetByName(SHEETS.QUICK_SEARCH);

  const characters = [];
  if (charSheet && charSheet.getLastRow() >= 2) {
    const rows = charSheet.getRange(2, 1, charSheet.getLastRow() - 1, 4).getValues();
    rows.forEach((r) => {
      if (r[0] || r[1]) {
        characters.push({
          id: String(r[0] || ''),
          name: normalizeText_(r[1]),
          relation: normalizeText_(r[2]),
          alias: normalizeText_(r[3])
        });
      }
    });
  }

  const history = [];
  if (histSheet && histSheet.getLastRow() >= 2) {
    const numCols = Math.max(14, histSheet.getLastColumn());
    const rows = histSheet.getRange(2, 1, histSheet.getLastRow() - 1, Math.min(numCols, 15)).getValues();
    rows.forEach((r) => {
      if (!r[3] && !r[10]) return;
      const dirRaw = String(r[6] || '');
      const direction = (dirRaw === DIR_LABELS.THEY_TO_ME || dirRaw === 'THEY_TO_ME')
        ? 'THEY_TO_ME' : 'ME_TO_THEY';
      history.push({
        txId: String(r[0] || ''),
        date: formatDateYmd_(r[1]),
        characterId: String(r[2] || ''),
        name: normalizeText_(r[3]),
        relation: normalizeText_(r[4]),
        alias: normalizeText_(r[5]),
        direction: direction,
        eventType: normalizeText_(r[7] || 'Đám cưới'),
        giftType: normalizeText_(r[8] || 'Tiền mặt'),
        giftDesc: normalizeText_(r[9]),
        amount: Number(r[10]) || 0,
        note: normalizeText_(r[11]),
        timestamp: String(r[12] || ''),
        evidenceUrl: String(r[13] || ''),
        proxyOrGroup: normalizeText_(r[14] || '')
      });
    });
  }

  const inflationPct = qsSheet ? (Number(qsSheet.getRange('E3').getValue()) || 0) : 0;

  return {
    version: 1,
    settings: { inflationPct: inflationPct },
    characters: characters,
    history: history
  };
}

function recomputeAllCharacters() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const charSheet = ss.getSheetByName(SHEETS.CHARACTERS);
    const histSheet = ss.getSheetByName(SHEETS.HISTORY);
    const qsSheet = ss.getSheetByName(SHEETS.QUICK_SEARCH);
    if (!charSheet || !histSheet) return;

    const data = readAllData_();
    const charMap = new Map();
    const keyToId = new Map();
    let maxNv = 0;

    data.characters.forEach((c) => {
      const m = /^NV(\d+)$/.exec(c.id);
      if (m) maxNv = Math.max(maxNv, parseInt(m[1], 10));
      const key = makePersonKey_(c.name, c.relation, c.alias);
      keyToId.set(key, c.id);
      charMap.set(c.id, {
        id: c.id,
        name: c.name,
        relation: c.relation,
        alias: c.alias,
        totalMe: 0,
        totalThey: 0,
        txCount: 0,
        lastDate: ''
      });
    });

    // Ensure every history row has txId and characterId
    let maxGd = 0;
    data.history.forEach((h) => {
      const m = /^GD(\d+)$/.exec(h.txId);
      if (m) maxGd = Math.max(maxGd, parseInt(m[1], 10));
    });

    let histDirty = false;
    data.history.forEach((h) => {
      if (!h.txId) {
        maxGd += 1;
        h.txId = 'GD' + String(maxGd).padStart(4, '0');
        histDirty = true;
      }
      const key = makePersonKey_(h.name, h.relation, h.alias);
      let cid = keyToId.get(key);
      if (!cid) {
        maxNv += 1;
        cid = 'NV' + String(maxNv).padStart(3, '0');
        keyToId.set(key, cid);
        charMap.set(cid, {
          id: cid,
          name: h.name,
          relation: h.relation,
          alias: h.alias,
          totalMe: 0,
          totalThey: 0,
          txCount: 0,
          lastDate: ''
        });
      }
      if (h.characterId !== cid) {
        h.characterId = cid;
        histDirty = true;
      }

      const item = charMap.get(cid);
      if (h.direction === 'ME_TO_THEY') item.totalMe += h.amount;
      else item.totalThey += h.amount;
      item.txCount += 1;
      if (!item.lastDate || h.date > item.lastDate) item.lastDate = h.date;
    });

    if (histDirty && data.history.length > 0) {
      // Write back row-by-row matching actual sheet row indices to avoid shifting if blank rows exist
      const lastHistRow = histSheet.getLastRow();
      const rawRows = histSheet.getRange(2, 1, lastHistRow - 1, 14).getValues();
      let hIdx = 0;
      for (let r = 0; r < rawRows.length && hIdx < data.history.length; r++) {
        if (!rawRows[r][3] && !rawRows[r][10]) continue;
        const h = data.history[hIdx++];
        histSheet.getRange(r + 2, 1, 1, 3).setValues([[h.txId, h.date, h.characterId]]);
      }
    }

    // Write Nhân Vật
    const charRows = Array.from(charMap.values()).map((c) => {
      const diff = c.totalThey - c.totalMe;
      const status = diff > 0
        ? 'Cần đi lại (+' + diff.toLocaleString('vi-VN') + 'đ)'
        : diff < 0
        ? 'Mình đi nhiều hơn'
        : 'Cân bằng';
      return [c.id, c.name, c.relation, c.alias, c.totalMe, c.totalThey, diff, status, c.txCount, c.lastDate];
    });

    if (charSheet.getLastRow() >= 2) {
      charSheet.getRange(2, 1, charSheet.getLastRow() - 1, 10).clearContent();
    }
    if (charRows.length > 0) {
      charSheet.getRange(2, 1, charRows.length, 10).setValues(charRows);
    }

    // Refresh Quick Search dropdown in B4
    if (qsSheet && charRows.length > 0) {
      const labels = charRows.map((r) => r[0] + ' | ' + r[1] + ' (' + r[2] + (r[3] ? ' - ' + r[3] : '') + ')');
      const rule = SpreadsheetApp.newDataValidation().requireValueInList(labels, true).build();
      qsSheet.getRange('B4').setDataValidation(rule);
    }
  } catch (err) {
    logError_('recomputeAllCharacters', err);
    throw err;
  }
}

function renderQuickSearchOnSheet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const qsSheet = ss.getSheetByName(SHEETS.QUICK_SEARCH);
    const charSheet = ss.getSheetByName(SHEETS.CHARACTERS);
    if (!qsSheet || !charSheet) return;

    const queryRaw = String(qsSheet.getRange('B3').getValue() || '').trim();
    const dropdownRaw = String(qsSheet.getRange('B4').getValue() || '').trim();
    const inflationPct = Number(qsSheet.getRange('E3').getValue()) || 0;

    // Clear previous result area
    qsSheet.getRange('A6:G200').clearContent().clearFormat();

    const data = readAllData_();
    let targetChar = null;

    if (dropdownRaw && dropdownRaw.indexOf('|') > 0) {
      const pickedId = dropdownRaw.split('|')[0].trim();
      targetChar = data.characters.find((c) => c.id === pickedId) || null;
    }
    if (!targetChar && queryRaw) {
      const q = removeVietnameseTones_(queryRaw);
      targetChar = data.characters.find((c) => {
        const hay = removeVietnameseTones_(c.name + ' ' + c.relation + ' ' + c.alias);
        return hay.indexOf(q) !== -1;
      }) || null;
    }

    if (!targetChar) {
      qsSheet.getRange('A6').setValue('Chưa tìm thấy nhân vật khớp. Hãy nhập từ khóa ở B3 hoặc chọn từ danh sách B4.');
      return;
    }

    const txs = data.history
      .filter((h) => h.characterId === targetChar.id)
      .sort((a, b) => (b.date > a.date ? 1 : -1));

    let totalMe = 0;
    let totalThey = 0;
    let lastTheyToMe = null;
    txs.forEach((t) => {
      if (t.direction === 'ME_TO_THEY') totalMe += t.amount;
      else {
        totalThey += t.amount;
        if (!lastTheyToMe) lastTheyToMe = t;
      }
    });
    const diff = totalThey - totalMe;
    const suggested = lastTheyToMe ? roundTo50k_(lastTheyToMe.amount * (1 + inflationPct / 100)) : 0;

    // Summary block
    qsSheet.getRange('A6').setValue('HỒ SƠ: ' + targetChar.name + ' (' + targetChar.relation + (targetChar.alias ? ' - ' + targetChar.alias : '') + ')')
      .setFontSize(12).setFontWeight('bold').setBackground('#e0f2fe');
    qsSheet.getRange('A7:B7').setValues([['Tổng Tôi đi họ:', totalMe]]);
    qsSheet.getRange('A8:B8').setValues([['Tổng Họ đi tôi:', totalThey]]);
    qsSheet.getRange('A9:B9').setValues([['Chênh lệch (Họ đi - Tôi đi):', diff]]);
    qsSheet.getRange('B7:B9').setNumberFormat('#,##0" ₫"').setFontWeight('bold');

    qsSheet.getRange('D7').setValue('GỢI Ý MỨC ĐI LẠI TỐI THIỂU:').setFontWeight('bold');
    if (lastTheyToMe) {
      qsSheet.getRange('E7').setValue(suggested).setNumberFormat('#,##0" ₫"').setFontWeight('bold').setFontSize(13).setBackground('#dcfce7');
      qsSheet.getRange('D8').setValue('Mốc gần nhất họ đi mình: ' + lastTheyToMe.amount.toLocaleString('vi-VN') + 'đ (' + lastTheyToMe.eventType + ' · ' + lastTheyToMe.date + ')');
    } else {
      qsSheet.getRange('E7').setValue('Chưa có lịch sử họ đi bạn');
    }

    // Detail table
    qsSheet.getRange('A12:F12').setValues([['Ngày', 'Chiều', 'Dịp', 'Hình thức', 'Giá trị (VNĐ)', 'Ghi chú']])
      .setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffffff');

    if (txs.length > 0) {
      const detailRows = txs.map((t) => [
        t.date,
        t.direction === 'ME_TO_THEY' ? DIR_LABELS.ME_TO_THEY : DIR_LABELS.THEY_TO_ME,
        t.eventType,
        t.giftType + (t.giftDesc ? ' (' + t.giftDesc + ')' : ''),
        t.amount,
        t.note
      ]);
      qsSheet.getRange(13, 1, detailRows.length, 6).setValues(detailRows);
      qsSheet.getRange(13, 5, detailRows.length, 1).setNumberFormat('#,##0" ₫"');
    }
  } catch (err) {
    logError_('renderQuickSearchOnSheet', err);
  }
}

// ==========================================
// MUTATIONS (USED BY SIDEBAR & SYNC API)
// ==========================================

function upsertTransactionFromUi(payload) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let histSheet = ss.getSheetByName(SHEETS.HISTORY);
    if (!histSheet) {
      setupSheets();
      histSheet = ss.getSheetByName(SHEETS.HISTORY);
    }

    const name = normalizeText_(payload.name);
    const relation = normalizeText_(payload.relation);
    const alias = normalizeText_(payload.alias);
    if (!name || !relation) throw new Error('Tên và Quan hệ không được để trống.');

    const dirLabel = payload.direction === 'THEY_TO_ME' ? DIR_LABELS.THEY_TO_ME : DIR_LABELS.ME_TO_THEY;
    const amount = Number(payload.amount) || 0;
    const date = payload.date || formatDateYmd_(new Date());

    const data = readAllData_();
    let targetRow = -1;
    let txId = payload.txId || '';

    if (txId && histSheet.getLastRow() >= 2) {
      const ids = histSheet.getRange(2, 1, histSheet.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === txId) {
          targetRow = i + 2;
          break;
        }
      }
    }

    if (targetRow === -1) {
      let maxGd = 0;
      data.history.forEach((h) => {
        const m = /^GD(\d+)$/.exec(h.txId);
        if (m) maxGd = Math.max(maxGd, parseInt(m[1], 10));
      });
      txId = 'GD' + String(maxGd + 1).padStart(4, '0');
      targetRow = histSheet.getLastRow() + 1;
    }

    const rowValues = [
      txId,
      date,
      payload.characterId || '',
      name,
      relation,
      alias,
      dirLabel,
      payload.eventType || 'Đám cưới',
      payload.giftType || 'Tiền mặt',
      payload.giftType === 'Hiện vật' ? normalizeText_(payload.giftDesc) : '',
      amount,
      normalizeText_(payload.note),
      payload.timestamp || new Date().toISOString(),
      payload.evidenceUrl || '',
      normalizeText_(payload.proxyOrGroup || '')
    ];

    histSheet.getRange(targetRow, 1, 1, 15).setValues([rowValues]);
    recomputeAllCharacters();
    return readAllData_();
  } catch (err) {
    logError_('upsertTransactionFromUi', err, payload);
    throw err;
  }
}

function deleteTransactionById(txId) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const histSheet = ss.getSheetByName(SHEETS.HISTORY);
    if (!histSheet || histSheet.getLastRow() < 2) return readAllData_();

    const ids = histSheet.getRange(2, 1, histSheet.getLastRow() - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) {
      if (String(ids[i][0]) === String(txId)) {
        histSheet.deleteRow(i + 2);
        break;
      }
    }
    recomputeAllCharacters();
    return readAllData_();
  } catch (err) {
    logError_('deleteTransactionById', err, { txId: txId });
    throw err;
  }
}

function exportAllAsJson() {
  return JSON.stringify(readAllData_(), null, 2);
}

function importFromJson(jsonTextOrObj) {
  try {
    const parsed = typeof jsonTextOrObj === 'string' ? JSON.parse(jsonTextOrObj) : jsonTextOrObj;
    if (!parsed || !Array.isArray(parsed.characters) || !Array.isArray(parsed.history)) {
      throw new Error('Dữ liệu JSON không đúng định dạng SuperEventLedger.');
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss.getSheetByName(SHEETS.HISTORY) || !ss.getSheetByName(SHEETS.CHARACTERS)) {
      setupSheets();
    }

    const charSheet = ss.getSheetByName(SHEETS.CHARACTERS);
    const histSheet = ss.getSheetByName(SHEETS.HISTORY);
    const qsSheet = ss.getSheetByName(SHEETS.QUICK_SEARCH);

    if (qsSheet && parsed.settings && parsed.settings.inflationPct !== undefined) {
      qsSheet.getRange('E3').setValue(Number(parsed.settings.inflationPct) || 0);
    }

    // Clear existing rows
    if (charSheet.getLastRow() >= 2) {
      charSheet.getRange(2, 1, charSheet.getLastRow() - 1, 10).clearContent();
    }
    if (histSheet.getLastRow() >= 2) {
      histSheet.getRange(2, 1, histSheet.getLastRow() - 1, 15).clearContent();
    }

    if (parsed.characters.length > 0) {
      const charRows = parsed.characters.map((c) => [c.id || '', c.name || '', c.relation || '', c.alias || '']);
      charSheet.getRange(2, 1, charRows.length, 4).setValues(charRows);
    }

    if (parsed.history.length > 0) {
      const histRows = parsed.history.map((h) => [
        h.txId || '',
        h.date || '',
        h.characterId || '',
        h.name || '',
        h.relation || '',
        h.alias || '',
        h.direction === 'THEY_TO_ME' ? DIR_LABELS.THEY_TO_ME : DIR_LABELS.ME_TO_THEY,
        h.eventType || 'Đám cưới',
        h.giftType || 'Tiền mặt',
        h.giftDesc || '',
        Number(h.amount) || 0,
        h.note || '',
        h.timestamp || '',
        h.evidenceUrl || '',
        h.proxyOrGroup || ''
      ]);
      histSheet.getRange(2, 1, histRows.length, 15).setValues(histRows);
    }

    recomputeAllCharacters();
    return readAllData_();
  } catch (err) {
    logError_('importFromJson', err);
    throw err;
  }
}

function getSidebarBootstrap() {
  const data = readAllData_();
  return {
    characters: data.characters
  };
}

// ==========================================
// WEB APP SYNC API (doGet / doPost)
// ==========================================

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function verifyToken_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty('SYNC_TOKEN') || '';
  if (!expected) return false;
  return String(token || '').trim() === expected;
}

function getWebAppBootstrap() {
  return readAllData_();
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    // When accessed directly in a browser without ?action=..., serve the Web App UI
    if (!params.action) {
      return HtmlService.createHtmlOutputFromFile('WebApp')
        .setTitle('SuperEventLedger — Sổ 2 Chiều')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1');
    }

    if (!verifyToken_(params.token)) {
      return jsonOut_({ ok: false, error: 'UNAUTHORIZED', message: 'Token đồng bộ không hợp lệ hoặc chưa được cài đặt trên Sheet.' });
    }
    const action = params.action;
    if (action === 'pull') {
      return jsonOut_({ ok: true, data: readAllData_(), syncedAt: new Date().toISOString() });
    }
    return jsonOut_({ ok: false, error: 'UNKNOWN_ACTION', message: 'Action không hỗ trợ: ' + action });
  } catch (err) {
    logError_('doGet', err);
    return jsonOut_({ ok: false, error: 'INTERNAL_ERROR', message: err.message });
  }
}

function doPost(e) {
  try {
    const bodyText = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(bodyText);
    if (!verifyToken_(body.token)) {
      return jsonOut_({ ok: false, error: 'UNAUTHORIZED', message: 'Token đồng bộ không hợp lệ.' });
    }

    if (body.action === 'upsertTx') {
      const data = upsertTransactionFromUi(body.payload || {});
      return jsonOut_({ ok: true, data: data, syncedAt: new Date().toISOString() });
    }
    if (body.action === 'deleteTx') {
      const data = deleteTransactionById(body.txId);
      return jsonOut_({ ok: true, data: data, syncedAt: new Date().toISOString() });
    }
    if (body.action === 'importAll') {
      const data = importFromJson(body.data);
      return jsonOut_({ ok: true, data: data, syncedAt: new Date().toISOString() });
    }
    return jsonOut_({ ok: false, error: 'UNKNOWN_ACTION', message: 'Action không hỗ trợ: ' + body.action });
  } catch (err) {
    logError_('doPost', err);
    return jsonOut_({ ok: false, error: 'INTERNAL_ERROR', message: err.message });
  }
}

// ==========================================
// QUICK ERROR LOGGER (_DebugLog)
// ==========================================

function logError_(fnName, err, extra) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let dbgSheet = ss.getSheetByName(SHEETS.DEBUG);
    if (!dbgSheet) {
      dbgSheet = ss.insertSheet(SHEETS.DEBUG);
      dbgSheet.hideSheet();
      dbgSheet.getRange(1, 1, 1, 5).setValues([['Timestamp', 'Hàm', 'Thông báo lỗi', 'Stack Trace', 'Dữ liệu tóm tắt']]);
    }
    const msg = err && err.message ? err.message : String(err);
    const stack = err && err.stack ? err.stack : '(no stack)';
    dbgSheet.insertRowAfter(1);
    dbgSheet.getRange(2, 1, 1, 5).setValues([[
      new Date().toISOString(),
      String(fnName || ''),
      msg,
      stack,
      extra ? JSON.stringify(extra).slice(0, 500) : ''
    ]]);
    if (dbgSheet.getLastRow() > 101) {
      dbgSheet.deleteRows(102, dbgSheet.getLastRow() - 101);
    }
  } catch (_) {
    // Ignore logging failures
  }
}

function getDebugReportMarkdown() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dbgSheet = ss.getSheetByName(SHEETS.DEBUG);
  const lines = [
    '### SuperEventLedger Debug Report (Google Sheets)',
    '- **Generated**: ' + new Date().toISOString(),
    ''
  ];
  if (!dbgSheet || dbgSheet.getLastRow() < 2) {
    lines.push('_Không có lỗi nào trong `_DebugLog`._');
    return lines.join('\n');
  }
  const rows = dbgSheet.getRange(2, 1, Math.min(dbgSheet.getLastRow() - 1, 20), 5).getValues();
  rows.forEach((r, idx) => {
    lines.push('**#' + (idx + 1) + ' [' + r[0] + '] (' + r[1] + ')**: ' + r[2]);
    lines.push('```');
    lines.push(String(r[3] || ''));
    if (r[4]) lines.push('Extra: ' + r[4]);
    lines.push('```');
  });
  return lines.join('\n');
}
