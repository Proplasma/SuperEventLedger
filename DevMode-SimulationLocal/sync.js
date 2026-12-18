/**
 * Google Sheet Web App Sync Client for SuperEventLedger (DevMode Local).
 * Uses GET (?action=pull&token=...) and CORS-simple POST (Content-Type: text/plain).
 */
(function (global) {
  const SYNC_CONFIG_KEY = 'superEventLedger_syncConfig_v1';

  function loadConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (!raw) return { url: '', token: '', enabled: false, lastSyncedAt: '' };
      const parsed = JSON.parse(raw);
      return {
        url: String(parsed.url || '').trim(),
        token: String(parsed.token || '').trim(),
        enabled: Boolean(parsed.enabled),
        lastSyncedAt: String(parsed.lastSyncedAt || '')
      };
    } catch (_) {
      return { url: '', token: '', enabled: false, lastSyncedAt: '' };
    }
  }

  function saveConfig(cfg) {
    const clean = {
      url: String(cfg.url || '').trim(),
      token: String(cfg.token || '').trim(),
      enabled: Boolean(cfg.enabled),
      lastSyncedAt: String(cfg.lastSyncedAt || '')
    };
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(clean));
    return clean;
  }

  async function pullFromSheet(overrideCfg) {
    const cfg = overrideCfg || loadConfig();
    if (!cfg.url || !cfg.token) {
      throw new Error('Vui lòng nhập đầy đủ Web App URL và Sync Token.');
    }
    const sep = cfg.url.indexOf('?') === -1 ? '?' : '&';
    const endpoint = `${cfg.url}${sep}action=pull&token=${encodeURIComponent(cfg.token)}`;
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' khi kết nối Google Sheet.');
    const json = await res.json();
    if (!json.ok) throw new Error(json.message || json.error || 'Lỗi đồng bộ từ Google Sheet.');
    saveConfig({ ...cfg, lastSyncedAt: json.syncedAt || new Date().toISOString() });
    return json.data;
  }

  async function postToSheet(bodyObj, overrideCfg) {
    const cfg = overrideCfg || loadConfig();
    if (!cfg.url || !cfg.token) {
      throw new Error('Chưa cấu hình Web App URL hoặc Sync Token.');
    }
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...bodyObj, token: cfg.token })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' khi gửi dữ liệu lên Google Sheet.');
    const json = await res.json();
    if (!json.ok) throw new Error(json.message || json.error || 'Google Sheet trả về lỗi.');
    saveConfig({ ...cfg, lastSyncedAt: json.syncedAt || new Date().toISOString() });
    return json.data;
  }

  async function pushUpsertTx(payload) {
    return postToSheet({ action: 'upsertTx', payload });
  }

  async function pushDeleteTx(txId) {
    return postToSheet({ action: 'deleteTx', txId });
  }

  async function pushImportAll(dataObj, overrideCfg) {
    return postToSheet({ action: 'importAll', data: dataObj }, overrideCfg);
  }

  global.SheetSync = {
    loadConfig,
    saveConfig,
    pullFromSheet,
    pushUpsertTx,
    pushDeleteTx,
    pushImportAll
  };
})(window);
