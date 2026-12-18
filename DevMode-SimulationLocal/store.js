/**
 * Data Store & Business Logic for SuperEventLedger (DevMode Local).
 * Mirrors the 3 Google Sheet tabs: Nhân Vật, Lịch Sử, Tìm Kiếm Nhanh.
 */
(function (global) {
  const STORAGE_KEY = 'superEventLedger_data_v1';

  const DEFAULT_SETTINGS = {
    inflationPct: 0
  };

  function removeVietnameseTones(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function normalizeText(str) {
    return String(str || '').trim().replace(/\s+/g, ' ');
  }

  function makePersonKey(name, relation, alias) {
    return [
      removeVietnameseTones(name),
      removeVietnameseTones(relation),
      removeVietnameseTones(alias || '')
    ].join('|');
  }

  function roundTo50k(amount) {
    if (!amount || amount <= 0) return 0;
    return Math.round(amount / 50000) * 50000;
  }

  function createSeedData() {
    if (global.PERSONAL_SEED_DATA) {
      return JSON.parse(JSON.stringify(global.PERSONAL_SEED_DATA));
    }
    const characters = [
      { id: 'NV001', name: 'Nguyễn Bằng Đô', relation: 'Đồng nghiệp', alias: 'Team Backend' },
      { id: 'NV002', name: 'Ngọc Huy', relation: 'Bạn cấp 3', alias: '' },
      { id: 'NV003', name: 'Hùng', relation: 'Bạn cấp 3', alias: 'Hùng cận' },
      { id: 'NV004', name: 'Hùng', relation: 'Bạn cấp 3', alias: 'Hùng cao' },
      { id: 'NV005', name: 'Cô Lan', relation: 'Họ hàng', alias: 'Cô ruột bên ngoại' }
    ];

    const history = [
      {
        txId: 'GD0001',
        date: '2024-03-15',
        characterId: 'NV001',
        name: 'Nguyễn Bằng Đô',
        relation: 'Đồng nghiệp',
        alias: 'Team Backend',
        direction: 'THEY_TO_ME',
        eventType: 'Đám cưới',
        giftType: 'Tiền mặt',
        giftDesc: '',
        amount: 1000000,
        note: 'Mừng cưới mình tại Hà Nội',
        timestamp: '2024-03-15T11:30:00.000Z',
        evidenceUrl: ''
      },
      {
        txId: 'GD0002',
        date: '2025-01-10',
        characterId: 'NV001',
        name: 'Nguyễn Bằng Đô',
        relation: 'Đồng nghiệp',
        alias: 'Team Backend',
        direction: 'ME_TO_THEY',
        eventType: 'Tân gia',
        giftType: 'Hiện vật',
        giftDesc: 'Bộ ấm chén Minh Long',
        amount: 500000,
        note: 'Đi chung nhóm phòng IT',
        timestamp: '2025-01-10T18:00:00.000Z',
        evidenceUrl: ''
      },
      {
        txId: 'GD0003',
        date: '2024-11-20',
        characterId: 'NV002',
        name: 'Ngọc Huy',
        relation: 'Bạn cấp 3',
        alias: '',
        direction: 'ME_TO_THEY',
        eventType: 'Đám cưới',
        giftType: 'Tiền mặt',
        giftDesc: '',
        amount: 1000000,
        note: 'Cưới ở quê',
        timestamp: '2024-11-20T10:00:00.000Z',
        evidenceUrl: ''
      },
      {
        txId: 'GD0004',
        date: '2025-05-04',
        characterId: 'NV003',
        name: 'Hùng',
        relation: 'Bạn cấp 3',
        alias: 'Hùng cận',
        direction: 'THEY_TO_ME',
        eventType: 'Đầy tháng',
        giftType: 'Tiền mặt',
        giftDesc: '',
        amount: 500000,
        note: 'Đầy tháng bé đầu',
        timestamp: '2025-05-04T12:15:00.000Z',
        evidenceUrl: ''
      },
      {
        txId: 'GD0005',
        date: '2025-08-18',
        characterId: 'NV004',
        name: 'Hùng',
        relation: 'Bạn cấp 3',
        alias: 'Hùng cao',
        direction: 'ME_TO_THEY',
        eventType: 'Đám cưới',
        giftType: 'Tiền mặt',
        giftDesc: '',
        amount: 500000,
        note: '',
        timestamp: '2025-08-18T11:00:00.000Z',
        evidenceUrl: ''
      },
      {
        txId: 'GD0006',
        date: '2024-03-15',
        characterId: 'NV005',
        name: 'Cô Lan',
        relation: 'Họ hàng',
        alias: 'Cô ruột bên ngoại',
        direction: 'THEY_TO_ME',
        eventType: 'Đám cưới',
        giftType: 'Hiện vật',
        giftDesc: '1 chỉ vàng 9999',
        amount: 7000000,
        note: 'Cô tặng lúc rước dâu',
        timestamp: '2024-03-15T09:00:00.000Z',
        evidenceUrl: ''
      }
    ];

    return {
      version: 1,
      settings: { ...DEFAULT_SETTINGS },
      characters,
      history
    };
  }

  let db = loadDb();

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        if (global.PERSONAL_SEED_DATA) {
          localStorage.setItem('superEventLedger_personalApplied_v1', '1');
        }
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (global.PERSONAL_SEED_DATA && !localStorage.getItem('superEventLedger_personalApplied_v1')) {
        const personal = createSeedData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(personal));
        localStorage.setItem('superEventLedger_personalApplied_v1', '1');
        return personal;
      }
      return {
        version: 1,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        characters: Array.isArray(parsed.characters) ? parsed.characters : [],
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (err) {
      global.AppLogger.captureError('store.loadDb', err);
      return createSeedData();
    }
  }

  function saveDb() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function nextCharId() {
    let maxNum = 0;
    db.characters.forEach((c) => {
      const m = /^NV(\d+)$/.exec(c.id);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return 'NV' + String(maxNum + 1).padStart(3, '0');
  }

  function nextTxId() {
    let maxNum = 0;
    db.history.forEach((h) => {
      const m = /^GD(\d+)$/.exec(h.txId);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return 'GD' + String(maxNum + 1).padStart(4, '0');
  }

  function findOrCreateCharacter(name, relation, alias) {
    const cleanName = normalizeText(name);
    const cleanRel = normalizeText(relation);
    const cleanAlias = normalizeText(alias || '');
    const key = makePersonKey(cleanName, cleanRel, cleanAlias);

    let existing = db.characters.find(
      (c) => makePersonKey(c.name, c.relation, c.alias) === key
    );
    if (!existing) {
      existing = {
        id: nextCharId(),
        name: cleanName,
        relation: cleanRel,
        alias: cleanAlias
      };
      db.characters.push(existing);
    }
    return existing;
  }

  function addOrUpdateTransaction(payload) {
    const char = findOrCreateCharacter(payload.name, payload.relation, payload.alias);
    const amount = Math.max(0, Number(payload.amount) || 0);

    if (payload.txId) {
      const idx = db.history.findIndex((h) => h.txId === payload.txId);
      if (idx === -1) throw new Error('Không tìm thấy giao dịch: ' + payload.txId);

      db.history[idx] = {
        ...db.history[idx],
        date: payload.date,
        characterId: char.id,
        name: char.name,
        relation: char.relation,
        alias: char.alias,
        direction: payload.direction,
        eventType: payload.eventType,
        giftType: payload.giftType,
        giftDesc: payload.giftType === 'Hiện vật' ? normalizeText(payload.giftDesc) : '',
        amount,
        note: normalizeText(payload.note),
        proxyOrGroup: normalizeText(payload.proxyOrGroup || ''),
        timestamp: payload.timestamp !== undefined ? payload.timestamp : db.history[idx].timestamp,
        evidenceUrl: payload.evidenceUrl !== undefined ? payload.evidenceUrl : db.history[idx].evidenceUrl
      };
      saveDb();
      return db.history[idx];
    }

    const record = {
      txId: nextTxId(),
      date: payload.date,
      characterId: char.id,
      name: char.name,
      relation: char.relation,
      alias: char.alias,
      direction: payload.direction,
      eventType: payload.eventType,
      giftType: payload.giftType,
      giftDesc: payload.giftType === 'Hiện vật' ? normalizeText(payload.giftDesc) : '',
      amount,
      note: normalizeText(payload.note),
      proxyOrGroup: normalizeText(payload.proxyOrGroup || ''),
      timestamp: payload.timestamp || new Date().toISOString(),
      evidenceUrl: payload.evidenceUrl || ''
    };
    db.history.push(record);
    saveDb();
    return record;
  }

  function deleteTransaction(txId) {
    const before = db.history.length;
    db.history = db.history.filter((h) => h.txId !== txId);
    if (db.history.length === before) {
      throw new Error('Không thể xóa giao dịch không tồn tại: ' + txId);
    }
    saveDb();
  }

  function updateCharacter(charId, newName, newRelation, newAlias) {
    const char = db.characters.find((c) => c.id === charId);
    if (!char) throw new Error('Không tìm thấy nhân vật: ' + charId);

    const cleanName = normalizeText(newName);
    const cleanRel = normalizeText(newRelation);
    const cleanAlias = normalizeText(newAlias);
    const newKey = makePersonKey(cleanName, cleanRel, cleanAlias);

    const duplicate = db.characters.find(
      (c) => c.id !== charId && makePersonKey(c.name, c.relation, c.alias) === newKey
    );
    if (duplicate) {
      throw new Error('Đã tồn tại nhân vật khác trùng Tên + Quan hệ + Ghi chú.');
    }

    char.name = cleanName;
    char.relation = cleanRel;
    char.alias = cleanAlias;

    db.history.forEach((h) => {
      if (h.characterId === charId) {
        h.name = cleanName;
        h.relation = cleanRel;
        h.alias = cleanAlias;
      }
    });
    saveDb();
    return char;
  }

  function deleteCharacter(charId) {
    const used = db.history.some((h) => h.characterId === charId);
    if (used) {
      throw new Error('Không thể xóa nhân vật đang có giao dịch trong Lịch Sử.');
    }
    db.characters = db.characters.filter((c) => c.id !== charId);
    saveDb();
  }

  function getComputedCharacters() {
    const map = new Map();
    db.characters.forEach((c) => {
      map.set(c.id, {
        ...c,
        totalMeToThey: 0,
        countMeToThey: 0,
        totalTheyToMe: 0,
        countTheyToMe: 0,
        diff: 0,
        txCount: 0,
        lastDate: ''
      });
    });

    db.history.forEach((h) => {
      let item = map.get(h.characterId);
      if (!item) {
        item = {
          id: h.characterId,
          name: h.name,
          relation: h.relation,
          alias: h.alias || '',
          totalMeToThey: 0,
          countMeToThey: 0,
          totalTheyToMe: 0,
          countTheyToMe: 0,
          diff: 0,
          txCount: 0,
          lastDate: ''
        };
        map.set(h.characterId, item);
      }

      if (h.direction === 'ME_TO_THEY') {
        item.totalMeToThey += h.amount;
        item.countMeToThey += 1;
      } else {
        item.totalTheyToMe += h.amount;
        item.countTheyToMe += 1;
      }
      item.txCount += 1;
      if (!item.lastDate || h.date > item.lastDate) {
        item.lastDate = h.date;
      }
    });

    return Array.from(map.values()).map((item) => {
      item.diff = item.totalTheyToMe - item.totalMeToThey;
      return item;
    });
  }

  function getPersonDetail(charId, inflationPct) {
    const chars = getComputedCharacters();
    const char = chars.find((c) => c.id === charId);
    if (!char) return null;

    const txs = db.history
      .filter((h) => h.characterId === charId)
      .slice()
      .sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : b.txId.localeCompare(a.txId)));

    const lastTheyToMe = txs.find((t) => t.direction === 'THEY_TO_ME') || null;
    const pct = Number(inflationPct) || 0;
    const suggestedMin = lastTheyToMe
      ? roundTo50k(lastTheyToMe.amount * (1 + pct / 100))
      : null;

    return {
      character: char,
      transactions: txs,
      lastTheyToMe,
      suggestedMin,
      inflationPct: pct
    };
  }

  function getGlobalKpis() {
    let totalMe = 0;
    let countMe = 0;
    let totalThey = 0;
    let countThey = 0;
    db.history.forEach((h) => {
      if (h.direction === 'ME_TO_THEY') {
        totalMe += h.amount;
        countMe += 1;
      } else {
        totalThey += h.amount;
        countThey += 1;
      }
    });
    return {
      totalMe,
      countMe,
      totalThey,
      countThey,
      netDiff: totalThey - totalMe,
      totalPeople: db.characters.length,
      totalTx: db.history.length
    };
  }

  function getSettings() {
    return { ...db.settings };
  }

  function setInflationPct(pct) {
    db.settings.inflationPct = Number(pct) || 0;
    saveDb();
  }

  function getHistory() {
    return db.history
      .slice()
      .sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : b.txId.localeCompare(a.txId)));
  }

  function exportJson() {
    return JSON.stringify(db, null, 2);
  }

  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.characters) || !Array.isArray(parsed.history)) {
      throw new Error('File JSON không đúng định dạng SuperEventLedger.');
    }
    db = {
      version: 1,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      characters: parsed.characters,
      history: parsed.history
    };
    saveDb();
  }

  function resetSeed() {
    db = createSeedData();
    saveDb();
  }

  function clearAllData() {
    db = {
      version: 1,
      settings: { ...DEFAULT_SETTINGS },
      characters: [],
      history: []
    };
    if (global.PERSONAL_SEED_DATA) {
      localStorage.setItem('superEventLedger_personalApplied_v1', '1');
    }
    saveDb();
  }

  function getAvailableYears() {
    const years = new Set();
    db.history.forEach((h) => {
      if (h.date && h.date.length >= 4) years.add(h.date.slice(0, 4));
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }

  function getAnalyticsSummary(yearFilter) {
    const year = yearFilter && yearFilter !== 'ALL' ? String(yearFilter) : null;
    const scopedHistory = year
      ? db.history.filter((h) => h.date && h.date.startsWith(year))
      : db.history;

    const chars = getComputedCharacters();
    const outTxs = scopedHistory.filter((h) => h.direction === 'ME_TO_THEY');
    const inTxs = scopedHistory.filter((h) => h.direction === 'THEY_TO_ME');

    let totalMe = 0;
    let totalThey = 0;
    outTxs.forEach((h) => (totalMe += h.amount));
    inTxs.forEach((h) => (totalThey += h.amount));

    const kpis = {
      totalMe,
      countMe: outTxs.length,
      totalThey,
      countThey: inTxs.length,
      netDiff: totalThey - totalMe,
      totalPeople: chars.length,
      totalTx: scopedHistory.length
    };

    const avgOut = outTxs.length ? Math.round(totalMe / outTxs.length) : 0;
    const avgIn = inTxs.length ? Math.round(totalThey / inTxs.length) : 0;
    const recoveryRate = totalMe > 0 ? Math.round((totalThey / totalMe) * 100) : 0;

    // Breakdown by relation (ME_TO_THEY & THEY_TO_ME)
    const byRelationMap = new Map();
    scopedHistory.forEach((h) => {
      const rel = h.relation || 'Khác';
      if (!byRelationMap.has(rel)) {
        byRelationMap.set(rel, { label: rel, outSum: 0, outCount: 0, inSum: 0, inCount: 0 });
      }
      const item = byRelationMap.get(rel);
      if (h.direction === 'ME_TO_THEY') {
        item.outSum += h.amount;
        item.outCount += 1;
      } else {
        item.inSum += h.amount;
        item.inCount += 1;
      }
    });
    const byRelation = Array.from(byRelationMap.values()).sort((a, b) => b.outSum - a.outSum);

    // Breakdown by eventType
    const byEventMap = new Map();
    scopedHistory.forEach((h) => {
      const ev = h.eventType || 'Khác';
      if (!byEventMap.has(ev)) {
        byEventMap.set(ev, { label: ev, outSum: 0, outCount: 0, inSum: 0, inCount: 0 });
      }
      const item = byEventMap.get(ev);
      if (h.direction === 'ME_TO_THEY') {
        item.outSum += h.amount;
        item.outCount += 1;
      } else {
        item.inSum += h.amount;
        item.inCount += 1;
      }
    });
    const byEvent = Array.from(byEventMap.values()).sort((a, b) => b.outSum - a.outSum);

    // Breakdown by Month (YYYY-MM)
    const byMonthMap = new Map();
    outTxs.forEach((h) => {
      const ym = h.date && h.date.length >= 7 ? h.date.slice(0, 7) : 'Không rõ';
      if (!byMonthMap.has(ym)) byMonthMap.set(ym, { label: ym, outSum: 0, outCount: 0 });
      const mItem = byMonthMap.get(ym);
      mItem.outSum += h.amount;
      mItem.outCount += 1;
    });
    const byMonth = Array.from(byMonthMap.values()).sort((a, b) => b.label.localeCompare(a.label));

    // Most frequent envelope amount (ME_TO_THEY)
    const freqMap = new Map();
    outTxs.forEach((h) => {
      freqMap.set(h.amount, (freqMap.get(h.amount) || 0) + 1);
    });
    let topAmount = null;
    let topAmountCount = 0;
    freqMap.forEach((cnt, amt) => {
      if (cnt > topAmountCount) {
        topAmount = amt;
        topAmountCount = cnt;
      }
    });

    // Max single outgoing
    let maxOutTx = null;
    outTxs.forEach((h) => {
      if (!maxOutTx || h.amount > maxOutTx.amount) maxOutTx = h;
    });

    // Top spenders in scope
    const charOutMap = new Map();
    outTxs.forEach((h) => {
      if (!charOutMap.has(h.characterId)) {
        charOutMap.set(h.characterId, {
          id: h.characterId,
          name: h.name,
          relation: h.relation,
          alias: h.alias,
          countMeToThey: 0,
          totalMeToThey: 0
        });
      }
      const c = charOutMap.get(h.characterId);
      c.countMeToThey += 1;
      c.totalMeToThey += h.amount;
    });
    const topOutChars = Array.from(charOutMap.values())
      .sort((a, b) => b.totalMeToThey - a.totalMeToThey)
      .slice(0, 5);

    const unreciprocatedCount = chars.filter((c) => c.totalMeToThey > 0 && c.totalTheyToMe === 0).length;
    const oweThemCount = chars.filter((c) => c.diff > 0).length;

    return {
      kpis,
      avgOut,
      avgIn,
      recoveryRate,
      byRelation,
      byEvent,
      byMonth,
      topAmount,
      topAmountCount,
      outCount: outTxs.length,
      maxOutTx,
      topOutChars,
      unreciprocatedCount,
      oweThemCount,
      availableYears: getAvailableYears()
    };
  }

  function exportReadableText(rows) {
    const list = Array.isArray(rows) ? rows : getHistory();
    return list
      .map((h) => {
        const who = h.alias
          ? `${h.name} (${h.relation} - ${h.alias})`
          : `${h.name} (${h.relation})`;
        const dir = h.direction === 'THEY_TO_ME' ? 'Họ đi' : 'Tôi đi';
        const amt =
          h.amount >= 1000000 && h.amount % 100000 === 0
            ? (h.amount / 1000000).toString().replace(/\.0$/, '') + 'tr'
            : h.amount >= 1000 && h.amount % 1000 === 0
            ? h.amount / 1000 + 'k'
            : String(h.amount);
        const parts = [who, `${dir}: ${amt}`, h.eventType];
        if (h.note) parts.push(h.note);
        if (h.proxyOrGroup) parts.push(h.proxyOrGroup);
        if (h.date) parts.push(h.date);
        return parts.join(' | ');
      })
      .join('\n');
  }

  function parseAmountToken(raw) {
    const s = removeVietnameseTones(raw).replace(/\s+/g, '');
    const trMatch = /^(\d+(?:[.,]\d+)?)tr/.exec(s);
    if (trMatch) return Math.round(parseFloat(trMatch[1].replace(',', '.')) * 1000000);
    const kMatch = /^(\d+(?:[.,]\d+)?)k/.exec(s);
    if (kMatch) return Math.round(parseFloat(kMatch[1].replace(',', '.')) * 1000);
    const plain = s.replace(/[.,_]/g, '');
    const numMatch = /(\d+)/.exec(plain);
    if (!numMatch) return 0;
    const n = parseInt(numMatch[1], 10);
    return n > 0 && n < 1000 ? n * 1000 : n;
  }

  function detectEventType(text) {
    const t = removeVietnameseTones(text);
    if (t.includes('cuoi')) return 'Đám cưới';
    if (t.includes('tan gia') || t.includes('nha moi')) return 'Tân gia';
    if (t.includes('day thang') || t.includes('thoi noi')) return 'Đầy tháng';
    if (t.includes('ma') || t.includes('hieu') || t.includes('gio') || t.includes('50 ngay') || t.includes('49 ngay') || t.includes('100 ngay')) return 'Hiếu / Giỗ';
    if (t.includes('sinh nhat')) return 'Sinh nhật';
    return 'Khác';
  }

  function importReadableText(rawText) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) throw new Error('Không có dòng dữ liệu nào để nhập.');

    const today = new Date().toISOString().slice(0, 10);
    let imported = 0;

    lines.forEach((line) => {
      const cols = line.split(/\s*\|\s*|\s{2,}/).map((c) => c.trim()).filter(Boolean);
      if (cols.length < 2) return;

      // Parse col 0: "Tên (Quan hệ - Biệt danh)" or "Tên"
      let rawWho = cols[0];
      let name = rawWho;
      let relation = '';
      let alias = '';
      const parenMatch = /^(.+?)\(([^)]+)\)$/.exec(rawWho);
      if (parenMatch) {
        name = normalizeText(parenMatch[1]);
        const inside = parenMatch[2].split(/\s+-\s+/);
        relation = normalizeText(inside[0] || 'Khác');
        alias = normalizeText(inside.slice(1).join(' - '));
      } else {
        // Try matching existing unique character by name
        const qName = removeVietnameseTones(name);
        const hits = db.characters.filter((c) => removeVietnameseTones(c.name) === qName);
        if (hits.length === 1) {
          relation = hits[0].relation;
          alias = hits[0].alias || '';
        } else {
          relation = 'Khác';
        }
      }

      // Parse col 1: "[Tôi đi / Họ đi:] 100k"
      const col1 = cols[1];
      const col1NoTone = removeVietnameseTones(col1);
      const direction =
        col1NoTone.includes('ho di') || col1NoTone.includes('nhan') || col1NoTone.includes('mung lai')
          ? 'THEY_TO_ME'
          : 'ME_TO_THEY';
      const amount = parseAmountToken(col1);

      // Parse remaining cols: event / note / date
      const rest = cols.slice(2);
      let date = today;
      const noteParts = [];
      let eventType = '';

      rest.forEach((part) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(part)) {
          date = part;
          return;
        }
        const detected = detectEventType(part);
        if (!eventType && detected !== 'Khác') {
          eventType = detected;
        }
        if (!['Đám cưới', 'Tân gia', 'Đầy tháng', 'Hiếu / Giỗ', 'Sinh nhật', 'Khác'].includes(part)) {
          noteParts.push(part);
        }
      });

      addOrUpdateTransaction({
        name,
        relation,
        alias,
        direction,
        date,
        eventType: eventType || 'Khác',
        giftType: 'Tiền mặt',
        giftDesc: '',
        amount,
        note: noteParts.join(' · ')
      });
      imported += 1;
    });

    if (imported === 0) {
      throw new Error('Không đọc được dòng nào hợp lệ. Ví dụ chuẩn: Đô | 100k | đi cỗ cưới');
    }
    return imported;
  }

  global.LedgerStore = {
    removeVietnameseTones,
    parseAmountToken,
    addOrUpdateTransaction,
    deleteTransaction,
    updateCharacter,
    deleteCharacter,
    getComputedCharacters,
    getPersonDetail,
    getGlobalKpis,
    getSettings,
    setInflationPct,
    getHistory,
    getAvailableYears,
    exportJson,
    importJson,
    exportReadableText,
    importReadableText,
    resetSeed,
    clearAllData,
    getAnalyticsSummary
  };
})(window);
