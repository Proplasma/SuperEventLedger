/**
 * UI Controller for SuperEventLedger (DevMode Local).
 */
(function () {
  const Store = window.LedgerStore;
  const Logger = window.AppLogger;
  const Sync = window.SheetSync;

  let activeTab = 'quick-search';
  let selectedCharId = null;
  let analyticsYear = 'ALL';
  const plannerSelections = new Map(); // charId -> amount

  // Formatters
  function formatVND(num) {
    return (Number(num) || 0).toLocaleString('vi-VN') + ' ₫';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, isError) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast-error' : '');
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  // Safe wrapper for actions
  function runAction(actionName, fn) {
    try {
      Logger.logBreadcrumb(actionName);
      return fn();
    } catch (err) {
      Logger.captureError(actionName, err);
      showToast('Lỗi: ' + err.message, true);
    }
  }

  // Render KPIs
  function renderKpis() {
    const kpis = Store.getGlobalKpis();
    document.getElementById('kpiMeToThey').textContent = formatVND(kpis.totalMe);
    document.getElementById('kpiMeToTheyCount').textContent = `${kpis.countMe} lượt`;
    document.getElementById('kpiTheyToMe').textContent = formatVND(kpis.totalThey);
    document.getElementById('kpiTheyToMeCount').textContent = `${kpis.countThey} lượt`;

    const netEl = document.getElementById('kpiNetDiff');
    const netDescEl = document.getElementById('kpiNetDesc');
    netEl.textContent = (kpis.netDiff > 0 ? '+' : '') + formatVND(kpis.netDiff);
    netEl.className = 'kpi-value ' + (kpis.netDiff > 0 ? 'text-in' : kpis.netDiff < 0 ? 'text-out' : '');
    netDescEl.textContent =
      kpis.netDiff > 0
        ? 'Họ đang đi bạn nhiều hơn'
        : kpis.netDiff < 0
        ? 'Bạn đang đi họ nhiều hơn'
        : 'Hai chiều đang cân bằng';

    document.getElementById('kpiTotalPeople').textContent = `${kpis.totalPeople} người`;
    document.getElementById('kpiTotalTx').textContent = `${kpis.totalTx} giao dịch`;
    document.getElementById('tabHistoryCount').textContent = kpis.totalTx;
    document.getElementById('tabCharCount').textContent = kpis.totalPeople;
  }

  // Multi-factor amount matcher: "300k", ">=500k", "200k-500k"
  function matchAmountCondition(txAmount, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!q) return true;
    const rangeM = /^([^-]+)-([^-]+)$/.exec(q);
    if (rangeM) {
      const minV = Store.parseAmountToken(rangeM[1]);
      const maxV = Store.parseAmountToken(rangeM[2]);
      return txAmount >= minV && txAmount <= maxV;
    }
    if (q.startsWith('>=')) return txAmount >= Store.parseAmountToken(q.slice(2));
    if (q.startsWith('<=')) return txAmount <= Store.parseAmountToken(q.slice(2));
    if (q.startsWith('>')) return txAmount > Store.parseAmountToken(q.slice(1));
    if (q.startsWith('<')) return txAmount < Store.parseAmountToken(q.slice(1));
    const exact = Store.parseAmountToken(q);
    return exact > 0 ? txAmount === exact : true;
  }

  // Tab 1: Quick Search + Tìm kiếm đa tác nhân
  function renderQuickSearch() {
    const query = Store.removeVietnameseTones(document.getElementById('quickSearchInput').value);
    const clearBtn = document.getElementById('btnClearQuickSearch');
    clearBtn.classList.toggle('hidden', !query);

    const msPanel = document.getElementById('multiSearchPanel');
    const msActive = msPanel && !msPanel.classList.contains('hidden');
    const msName = msActive ? Store.removeVietnameseTones(document.getElementById('msNameInput').value) : '';
    const msRel = msActive ? Store.removeVietnameseTones(document.getElementById('msRelationInput').value) : '';
    const msAmt = msActive ? document.getElementById('msAmountInput').value.trim() : '';

    const hasFilter = Boolean(query || msName || msRel || msAmt);
    const allHistory = msAmt ? Store.getHistory() : [];
    const chars = Store.getComputedCharacters();

    const matched = hasFilter
      ? chars.filter((c) => {
          if (query) {
            const hay = Store.removeVietnameseTones(`${c.name} ${c.relation} ${c.alias}`);
            if (!hay.includes(query)) return false;
          }
          if (msName) {
            const nameHay = Store.removeVietnameseTones(`${c.name} ${c.alias}`);
            if (!nameHay.includes(msName)) return false;
          }
          if (msRel) {
            if (!Store.removeVietnameseTones(c.relation).includes(msRel)) return false;
          }
          if (msAmt) {
            const personTxs = allHistory.filter((h) => h.characterId === c.id);
            if (!personTxs.some((t) => matchAmountCondition(t.amount, msAmt))) return false;
          }
          return true;
        })
      : chars.slice().sort((a, b) => (b.lastDate || '').localeCompare(a.lastDate || '')).slice(0, 12);

    const msStatusEl = document.getElementById('multiSearchStatus');
    if (msStatusEl) {
      msStatusEl.textContent = (msName || msRel || msAmt)
        ? `Tìm kiếm đa tác nhân: khớp ${matched.length} đối tượng.`
        : 'Nhập 1 hoặc kết hợp nhiều điều kiện (Tên, Quan hệ, Số tiền) cùng lúc.';
    }

    const chipContainer = document.getElementById('quickSearchSuggestions');
    if (matched.length === 0) {
      chipContainer.innerHTML = '<span class="hint-text">Không tìm thấy nhân vật nào khớp điều kiện.</span>';
    } else {
      chipContainer.innerHTML = matched
        .map((c) => {
          const aliasText = c.alias ? ` (${escapeHtml(c.alias)})` : '';
          const isActive = c.id === selectedCharId ? ' active' : '';
          return `<button type="button" class="person-chip${isActive}" data-char-id="${escapeHtml(c.id)}">
            <strong>${escapeHtml(c.name)}</strong> · ${escapeHtml(c.relation)}${aliasText}
          </button>`;
        })
        .join('');
    }

    // Auto-select if exact 1 match during search
    if (hasFilter && matched.length === 1) {
      selectedCharId = matched[0].id;
    }

    renderQuickResultCard();
  }

  function renderQuickResultCard() {
    const container = document.getElementById('quickSearchResult');
    if (!selectedCharId) {
      container.innerHTML = `
        <div class="empty-state card">
          <p>Chọn hoặc gõ tên một người ở trên để xem <strong>Tổng kết 2 chiều</strong>, <strong>Gợi ý mức đi lại</strong> và <strong>Lịch sử qua lại</strong>.</p>
        </div>`;
      return;
    }

    const inflationPct = Number(document.getElementById('inflationInput').value) || 0;
    const detail = Store.getPersonDetail(selectedCharId, inflationPct);
    if (!detail) {
      selectedCharId = null;
      renderQuickResultCard();
      return;
    }

    const { character: c, transactions: txs, lastTheyToMe, suggestedMin } = detail;
    const diffStatus =
      c.diff > 0
        ? `<span class="pill pill-warn">Cần đi lại (+${formatVND(c.diff)})</span>`
        : c.diff < 0
        ? `<span class="pill pill-out">Mình đi nhiều hơn (${formatVND(Math.abs(c.diff))})</span>`
        : `<span class="pill pill-neutral">Cân bằng</span>`;

    const suggestionHtml = lastTheyToMe
      ? `
        <div class="suggestion-banner">
          <div>
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--accent);">Gợi ý mức đi lại cho phải phép</div>
            <div style="font-size:13px;margin-top:4px;">
              Lần gần nhất họ đi bạn: <strong class="num">${formatVND(lastTheyToMe.amount)}</strong>
              (${escapeHtml(lastTheyToMe.eventType)} · ${escapeHtml(lastTheyToMe.date)})
              ${inflationPct !== 0 ? ` · Điều chỉnh trượt giá <strong class="num">${inflationPct > 0 ? '+' : ''}${inflationPct}%</strong>` : ''}
            </div>
            ${c.diff > 0 ? `<div style="font-size:12px;color:var(--warn-color);margin-top:4px;">Tổng họ đang đi bạn nhiều hơn ${formatVND(c.diff)} — cân nhắc đi nhỉnh hơn mức tối thiểu.</div>` : ''}
          </div>
          <div class="text-right">
            <div style="font-size:11.5px;color:var(--text-muted);">Mức tối thiểu đề xuất</div>
            <div class="suggestion-amount">${formatVND(suggestedMin)}</div>
          </div>
        </div>`
      : `
        <div class="suggestion-banner">
          <div>
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--accent);">Gợi ý mức đi lại</div>
            <div style="font-size:13px;margin-top:4px;">Chưa có lịch sử họ đi bạn — cân nhắc mức phổ thông theo nhóm quan hệ <strong>${escapeHtml(c.relation)}</strong>.</div>
          </div>
        </div>`;

    const rowsHtml =
      txs.length === 0
        ? `<tr><td colspan="7" class="text-center">Chưa có giao dịch nào.</td></tr>`
        : txs
            .map((t) => {
              const dirBadge =
                t.direction === 'ME_TO_THEY'
                  ? '<span class="pill pill-out">Tôi đi họ</span>'
                  : '<span class="pill pill-in">Họ đi tôi</span>';
              const giftText = t.giftType === 'Hiện vật' && t.giftDesc ? ` (${escapeHtml(t.giftDesc)})` : '';
              const noteText = [t.note, t.proxyOrGroup ? `[${t.proxyOrGroup}]` : ''].filter(Boolean).join(' ');
              return `
                <tr>
                  <td>${escapeHtml(t.date)}</td>
                  <td>${dirBadge}</td>
                  <td>${escapeHtml(t.eventType)}</td>
                  <td>${escapeHtml(t.giftType)}${giftText}</td>
                  <td class="text-right"><strong>${formatVND(t.amount)}</strong></td>
                  <td>${escapeHtml(noteText)}</td>
                  <td class="text-center">
                    <button class="btn-icon" data-edit-tx="${escapeHtml(t.txId)}" title="Sửa">✏️</button>
                  </td>
                </tr>`;
            })
            .join('');

    container.innerHTML = `
      <div class="card">
        <div class="profile-header">
          <div>
            <h2 class="profile-title">${escapeHtml(c.name)}</h2>
            <div class="profile-meta">
              <span class="pill pill-rel">${escapeHtml(c.relation)}</span>
              ${c.alias ? `<span class="pill pill-alias">${escapeHtml(c.alias)}</span>` : ''}
              ${diffStatus}
            </div>
          </div>
          <button class="btn btn-primary btn-sm" id="btnQuickAddForPerson">＋ Ghi nhận thêm cho ${escapeHtml(c.name)}</button>
        </div>

        <div class="summary-3col">
          <div class="mini-stat">
            <div class="mini-stat-label">Tổng Tôi đi họ (${c.countMeToThey} lần)</div>
            <div class="mini-stat-val text-out">${formatVND(c.totalMeToThey)}</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-label">Tổng Họ đi tôi (${c.countTheyToMe} lần)</div>
            <div class="mini-stat-val text-in">${formatVND(c.totalTheyToMe)}</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-label">Chênh lệch (Họ đi - Tôi đi)</div>
            <div class="mini-stat-val">${c.diff > 0 ? '+' : ''}${formatVND(c.diff)}</div>
          </div>
        </div>

        ${suggestionHtml}

        <h3 style="font-size:15px;margin:16px 0 8px;">Lịch sử qua lại (${txs.length} lần)</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Chiều</th>
                <th>Dịp</th>
                <th>Hình thức</th>
                <th class="text-right">Giá trị</th>
                <th>Ghi chú</th>
                <th class="text-center">Sửa</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>`;

    document.getElementById('btnQuickAddForPerson').addEventListener('click', () => {
      openTxModal({ name: c.name, relation: c.relation, alias: c.alias });
    });
  }

  // Tab 2: History
  function renderHistory() {
    const yearSel = document.getElementById('historyFilterYear');
    const currentYear = yearSel.value || 'ALL';
    const years = Store.getAvailableYears();
    yearSel.innerHTML =
      '<option value="ALL">Tất cả năm</option>' +
      years.map((y) => `<option value="${y}">Năm ${y}</option>`).join('');
    if (years.includes(currentYear)) yearSel.value = currentYear;

    const q = Store.removeVietnameseTones(document.getElementById('historySearch').value);
    const dir = document.getElementById('historyFilterDir').value;
    const ev = document.getElementById('historyFilterEvent').value;
    const type = document.getElementById('historyFilterType').value;

    const rows = Store.getHistory().filter((h) => {
      if (yearSel.value !== 'ALL' && (!h.date || !h.date.startsWith(yearSel.value))) return false;
      if (dir !== 'ALL' && h.direction !== dir) return false;
      if (ev !== 'ALL' && h.eventType !== ev) return false;
      if (type !== 'ALL' && h.giftType !== type) return false;
      if (q) {
        const hay = Store.removeVietnameseTones(`${h.txId} ${h.name} ${h.relation} ${h.alias} ${h.eventType} ${h.giftDesc} ${h.note} ${h.proxyOrGroup || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = document.getElementById('historyTableBody');
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" class="text-center">Không có giao dịch nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = rows
      .map((h) => {
        const dirBadge =
          h.direction === 'ME_TO_THEY'
            ? '<span class="pill pill-out">Tôi đi họ</span>'
            : '<span class="pill pill-in">Họ đi tôi</span>';
        const giftLabel = h.giftType === 'Hiện vật' && h.giftDesc ? `${escapeHtml(h.giftType)} (${escapeHtml(h.giftDesc)})` : escapeHtml(h.giftType);
        const aliasSub = h.alias ? `<br><span class="hint-text">${escapeHtml(h.alias)}</span>` : '';
        const noteParts = [h.note, h.proxyOrGroup ? `[${h.proxyOrGroup}]` : ''].filter(Boolean).join(' ');
        return `
          <tr>
            <td><code>${escapeHtml(h.txId)}</code></td>
            <td>${escapeHtml(h.date)}</td>
            <td><strong>${escapeHtml(h.name)}</strong>${aliasSub}</td>
            <td>${escapeHtml(h.relation)}</td>
            <td>${dirBadge}</td>
            <td>${escapeHtml(h.eventType)}</td>
            <td>${giftLabel}</td>
            <td class="text-right"><strong>${formatVND(h.amount)}</strong></td>
            <td>${escapeHtml(noteParts)}</td>
            <td class="text-center">
              <button class="btn-icon" data-edit-tx="${escapeHtml(h.txId)}" title="Sửa">✏️</button>
              <button class="btn-icon" data-del-tx="${escapeHtml(h.txId)}" title="Xóa">🗑</button>
            </td>
          </tr>`;
      })
      .join('');
  }

  // Tab 3: Characters
  function renderCharacters() {
    const chars = Store.getComputedCharacters();

    // Refresh relation filter options
    const relSelect = document.getElementById('charFilterRelation');
    const currentRel = relSelect.value;
    const relations = Array.from(new Set(chars.map((c) => c.relation))).sort();
    relSelect.innerHTML =
      '<option value="ALL">Tất cả quan hệ</option>' +
      relations.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('');
    if (relations.includes(currentRel)) relSelect.value = currentRel;

    const q = Store.removeVietnameseTones(document.getElementById('charSearch').value);
    const inviteFilter = document.getElementById('charFilterInvite').value;
    const sortBy = document.getElementById('charSortBy').value;

    const filtered = chars
      .filter((c) => {
        if (relSelect.value !== 'ALL' && c.relation !== relSelect.value) return false;
        if (inviteFilter === 'INVITE_BACK' && !(c.totalMeToThey > 0 && c.totalTheyToMe === 0)) return false;
        if (inviteFilter === 'OWE_THEM' && !(c.diff > 0)) return false;
        if (q) {
          const hay = Store.removeVietnameseTones(`${c.id} ${c.name} ${c.relation} ${c.alias}`);
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'diff_desc') return b.diff - a.diff;
        if (sortBy === 'diff_asc') return a.diff - b.diff;
        if (sortBy === 'name_asc') return a.name.localeCompare(b.name, 'vi');
        return (b.lastDate || '').localeCompare(a.lastDate || '');
      });

    const tbody = document.getElementById('charactersTableBody');
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" class="text-center">Chưa có nhân vật nào.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered
      .map((c) => {
        const statusBadge =
          c.diff > 0
            ? `<span class="pill pill-warn">Cần đi lại (+${formatVND(c.diff)})</span>`
            : c.diff < 0
            ? `<span class="pill pill-out">Đi nhiều hơn</span>`
            : `<span class="pill pill-neutral">Cân bằng</span>`;
        return `
          <tr class="clickable-row" data-jump-char="${escapeHtml(c.id)}">
            <td><code>${escapeHtml(c.id)}</code></td>
            <td><strong>${escapeHtml(c.name)}</strong></td>
            <td>${escapeHtml(c.relation)}</td>
            <td>${escapeHtml(c.alias || '—')}</td>
            <td class="text-right text-out">${formatVND(c.totalMeToThey)}</td>
            <td class="text-right text-in">${formatVND(c.totalTheyToMe)}</td>
            <td class="text-right"><strong>${c.diff > 0 ? '+' : ''}${formatVND(c.diff)}</strong></td>
            <td>${statusBadge}</td>
            <td class="text-center">${c.txCount}</td>
            <td class="text-center">
              <button class="btn-icon" data-edit-char="${escapeHtml(c.id)}" title="Sửa nhân vật">✏️</button>
              <button class="btn-icon" data-del-char="${escapeHtml(c.id)}" title="Xóa nhân vật">🗑</button>
            </td>
          </tr>`;
      })
      .join('');
  }

  function renderAll() {
    renderKpis();
    renderQuickSearch();
    renderHistory();
    renderCharacters();
    renderAnalytics();
    refreshDatalistNames();
  }

  function renderAnalytics() {
    const container = document.getElementById('analyticsContent');
    if (!container) return;
    const a = Store.getAnalyticsSummary(analyticsYear);
    const totalOut = a.kpis.totalMe;

    const yearOptions = ['ALL', ...a.availableYears]
      .map((y) => `<option value="${y}"${y === analyticsYear ? ' selected' : ''}>${y === 'ALL' ? 'Tất cả thời gian' : 'Năm ' + y}</option>`)
      .join('');

    const monthBars = a.byMonth.length
      ? a.byMonth
          .map((m) => {
            const pct = totalOut > 0 ? Math.round((m.outSum / totalOut) * 100) : 0;
            return `
              <div>
                <div class="bar-row-head">
                  <span><strong class="num">${escapeHtml(m.label)}</strong> (${m.outCount} lượt)</span>
                  <span class="num">${formatVND(m.outSum)} (${pct}%)</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
              </div>`;
          })
          .join('')
      : '<p class="hint-text">Chưa có dữ liệu theo tháng.</p>';

    const relBars = a.byRelation.length
      ? a.byRelation
          .filter((r) => r.outSum > 0)
          .map((r) => {
            const pct = totalOut > 0 ? Math.round((r.outSum / totalOut) * 100) : 0;
            return `
              <div>
                <div class="bar-row-head">
                  <span><strong>${escapeHtml(r.label)}</strong> (${r.outCount} lượt)</span>
                  <span>${formatVND(r.outSum)} (${pct}%)</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
              </div>`;
          })
          .join('')
      : '<p class="hint-text">Chưa có dữ liệu chi ra.</p>';

    const evBars = a.byEvent.length
      ? a.byEvent
          .filter((ev) => ev.outSum > 0)
          .map((ev) => {
            const pct = totalOut > 0 ? Math.round((ev.outSum / totalOut) * 100) : 0;
            return `
              <div>
                <div class="bar-row-head">
                  <span><strong>${escapeHtml(ev.label)}</strong> (${ev.outCount} lượt)</span>
                  <span>${formatVND(ev.outSum)} (${pct}%)</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
              </div>`;
          })
          .join('')
      : '<p class="hint-text">Chưa có dữ liệu chi ra.</p>';

    const topCharsHtml = a.topOutChars.length
      ? a.topOutChars
          .map(
            (c, idx) => `
          <tr class="clickable-row" data-analytics-char="${escapeHtml(c.id)}">
            <td>#${idx + 1}</td>
            <td><strong>${escapeHtml(c.name)}</strong>${c.alias ? ` <span class="hint-text">(${escapeHtml(c.alias)})</span>` : ''}</td>
            <td>${escapeHtml(c.relation)}</td>
            <td class="text-center">${c.countMeToThey}</td>
            <td class="text-right text-out"><strong>${formatVND(c.totalMeToThey)}</strong></td>
          </tr>`
          )
          .join('')
      : '<tr><td colspan="5" class="text-center">Chưa có dữ liệu.</td></tr>';

    const insights = [];
    if (totalOut > 0) {
      insights.push(`Tổng cộng bạn đã chi <strong class="num">${formatVND(totalOut)}</strong> qua <strong>${a.outCount} lượt</strong> đi phong bì/quà (trung bình <strong class="num">${formatVND(a.avgOut)}/lượt</strong>).`);
    }
    if (a.byRelation.length > 0 && a.byRelation[0].outSum > 0) {
      const topRel = a.byRelation[0];
      const pct = totalOut > 0 ? Math.round((topRel.outSum / totalOut) * 100) : 0;
      insights.push(`Nhóm chi nhiều nhất là <strong>${escapeHtml(topRel.label)}</strong>: chiếm <strong class="num">${pct}%</strong> tổng chi (<span class="num">${formatVND(topRel.outSum)}</span>).`);
    }
    if (a.topAmount !== null) {
      insights.push(`Mệnh giá đi phổ biến nhất là <strong class="num">${formatVND(a.topAmount)}</strong> (${a.topAmountCount}/${a.outCount} lần).`);
    }
    if (a.maxOutTx) {
      insights.push(`Khoản chi đơn lẻ lớn nhất: <strong class="num">${formatVND(a.maxOutTx.amount)}</strong> cho <strong>${escapeHtml(a.maxOutTx.name)}</strong> (${escapeHtml(a.maxOutTx.eventType)}).`);
    }
    if (a.unreciprocatedCount > 0) {
      insights.push(`Hiện có <strong>${a.unreciprocatedCount} người</strong> bạn đã đi họ nhưng chưa có lượt họ đi lại mình.`);
    }
    if (a.oweThemCount > 0) {
      insights.push(`Bạn đang cần đi lại cho <strong>${a.oweThemCount} người</strong> (họ đang đi bạn nhiều hơn).`);
    }

    container.innerHTML = `
      <div class="toolbar" style="margin-bottom:14px;">
        <div class="toolbar-filters">
          <select id="analyticsYearSelect">${yearOptions}</select>
        </div>
        <button id="btnAnalyticsOpenPlanner" type="button" class="btn btn-secondary btn-sm">Dự toán đi đám cuối tuần</button>
      </div>

      <div class="summary-3col">
        <div class="mini-stat">
          <div class="mini-stat-label">Tổng "Cháy Ví" (Tôi đi họ)</div>
          <div class="mini-stat-val text-out">${formatVND(totalOut)}</div>
          <div class="hint-text">TB ${formatVND(a.avgOut)} / lượt</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Tỷ lệ đã thu hồi</div>
          <div class="mini-stat-val text-in">${a.recoveryRate}%</div>
          <div class="hint-text">Đã nhận ${formatVND(a.kpis.totalThey)}</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">Mức đi phổ biến nhất</div>
          <div class="mini-stat-val">${a.topAmount !== null ? formatVND(a.topAmount) : '—'}</div>
          <div class="hint-text">${a.topAmountCount}/${a.outCount} lượt đi</div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h3 style="margin:0 0 6px;font-size:14.5px;">Tóm tắt suy ra từ sổ</h3>
        <ul class="insight-list">
          ${insights.length ? insights.map((x) => `<li>${x}</li>`).join('') : '<li>Chưa đủ dữ liệu để phân tích.</li>'}
        </ul>
      </div>

      <div class="analytics-grid">
        <div class="card">
          <h3 style="margin:0;font-size:14.5px;">Theo nhóm quan hệ</h3>
          <div class="bar-list">${relBars}</div>
        </div>
        <div class="card">
          <h3 style="margin:0;font-size:14.5px;">Theo dịp / sự kiện</h3>
          <div class="bar-list">${evBars}</div>
        </div>
        <div class="card">
          <h3 style="margin:0;font-size:14.5px;">Theo tháng (Mùa cao điểm)</h3>
          <div class="bar-list">${monthBars}</div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h3 style="margin:0 0 10px;font-size:14.5px;">Top nhân vật chi nhiều nhất</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Nhân vật</th>
                <th>Quan hệ</th>
                <th class="text-center">Số lần mình đi</th>
                <th class="text-right">Tổng mình đã đi</th>
              </tr>
            </thead>
            <tbody>${topCharsHtml}</tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('analyticsYearSelect').addEventListener('change', (e) => {
      analyticsYear = e.target.value;
      renderAnalytics();
    });
    document.getElementById('btnAnalyticsOpenPlanner').addEventListener('click', openPlannerModal);
  }

  function refreshDatalistNames() {
    const names = Array.from(new Set(Store.getComputedCharacters().map((c) => c.name)));
    document.getElementById('existingNamesList').innerHTML = names
      .map((n) => `<option value="${escapeHtml(n)}"></option>`)
      .join('');
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'tab-' + tabName);
    });
  }

  // Modals
  function openTxModal(prefill) {
    const modal = document.getElementById('txModal');
    const titleEl = document.getElementById('txModalTitle');
    const form = document.getElementById('txForm');
    form.reset();

    const today = new Date().toISOString().slice(0, 10);
    document.getElementById('txDateInput').value = today;
    document.getElementById('txIdInput').value = '';
    document.getElementById('giftDescGroup').classList.add('hidden');

    if (prefill && prefill.txId) {
      titleEl.textContent = 'Chỉnh sửa Giao dịch ' + prefill.txId;
      document.getElementById('txIdInput').value = prefill.txId;
      document.getElementById('txNameInput').value = prefill.name;
      document.getElementById('txRelationInput').value = prefill.relation;
      document.getElementById('txAliasInput').value = prefill.alias || '';
      form.querySelector(`input[name="txDirection"][value="${prefill.direction}"]`).checked = true;
      document.getElementById('txDateInput').value = prefill.date;
      document.getElementById('txEventInput').value = prefill.eventType;
      document.getElementById('txTypeInput').value = prefill.giftType;
      document.getElementById('txGiftDescInput').value = prefill.giftDesc || '';
      document.getElementById('txAmountInput').value = prefill.amount;
      document.getElementById('txNoteInput').value = prefill.note || '';
      document.getElementById('txProxyGroupInput').value = prefill.proxyOrGroup || '';
      document.getElementById('giftDescGroup').classList.toggle('hidden', prefill.giftType !== 'Hiện vật');
    } else {
      titleEl.textContent = 'Ghi nhận Giao dịch Mới';
      if (prefill) {
        document.getElementById('txNameInput').value = prefill.name || '';
        document.getElementById('txRelationInput').value = prefill.relation || '';
        document.getElementById('txAliasInput').value = prefill.alias || '';
      }
    }
    modal.classList.remove('hidden');
  }

  function closeTxModal() {
    document.getElementById('txModal').classList.add('hidden');
  }

  function openCharModal(charId) {
    const char = Store.getComputedCharacters().find((c) => c.id === charId);
    if (!char) return;
    document.getElementById('editCharId').value = char.id;
    document.getElementById('editCharName').value = char.name;
    document.getElementById('editCharRelation').value = char.relation;
    document.getElementById('editCharAlias').value = char.alias || '';
    document.getElementById('charModal').classList.remove('hidden');
  }

  function renderDebugModal(snapshot) {
    const badge = document.getElementById('errorCountBadge');
    badge.textContent = snapshot.errors.length;
    badge.classList.toggle('hidden', snapshot.errors.length === 0);

    document.getElementById('debugErrorCount').textContent = snapshot.errors.length;
    document.getElementById('debugErrorList').textContent =
      snapshot.errors.length === 0
        ? 'Không có lỗi nào được ghi nhận.'
        : snapshot.errors
            .map((e, i) => `#${i + 1} [${e.time}] (${e.context})\n${e.message}\n${e.stack}`)
            .join('\n\n---\n\n');

    document.getElementById('debugBreadcrumbList').textContent =
      snapshot.breadcrumbs.length === 0
        ? 'Chưa có thao tác nào.'
        : snapshot.breadcrumbs
            .map((b) => `[${b.time}] ${b.action}${b.detail ? ' ' + JSON.stringify(b.detail) : ''}`)
            .join('\n');
  }

  // Event Budget Planner helpers (accessible from Analytics tab & Data menu)
  function updatePlannerTotal() {
    let total = 0;
    plannerSelections.forEach((amt) => (total += Number(amt) || 0));
    document.getElementById('plannerTotalAmount').textContent = formatVND(total);
  }

  function renderPlannerTable() {
    const q = Store.removeVietnameseTones(document.getElementById('plannerSearchInput').value);
    const inflationPct = Number(document.getElementById('inflationInput').value) || 0;
    const chars = Store.getComputedCharacters().filter((c) => {
      if (!q) return true;
      return Store.removeVietnameseTones(`${c.name} ${c.relation} ${c.alias}`).includes(q);
    });

    const tbody = document.getElementById('plannerTableBody');
    if (chars.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center">Không có nhân vật phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = chars
      .map((c) => {
        const detail = Store.getPersonDetail(c.id, inflationPct);
        const defaultAmt = detail && detail.suggestedMin ? detail.suggestedMin : 300000;
        const isChecked = plannerSelections.has(c.id);
        const currentAmt = isChecked ? plannerSelections.get(c.id) : defaultAmt;
        const lastNote =
          detail && detail.lastTheyToMe
            ? `${formatVND(detail.lastTheyToMe.amount)} (${escapeHtml(detail.lastTheyToMe.date)})`
            : 'Chưa có (mặc định 300k)';
        return `
          <tr>
            <td class="text-center">
              <input type="checkbox" data-planner-check="${escapeHtml(c.id)}" data-default-amt="${defaultAmt}" ${isChecked ? 'checked' : ''} />
            </td>
            <td><strong>${escapeHtml(c.name)}</strong>${c.alias ? ` <span class="hint-text">(${escapeHtml(c.alias)})</span>` : ''}</td>
            <td>${escapeHtml(c.relation)}</td>
            <td class="hint-text">${lastNote}</td>
            <td class="text-right">
              <input type="number" min="0" step="50000" data-planner-amt="${escapeHtml(c.id)}" value="${currentAmt}" ${isChecked ? '' : 'disabled'} style="width:120px;padding:4px 8px;border:1px solid var(--border);border-radius:5px;background:var(--surface-alt);color:var(--text);text-align:right;font-family:JetBrains Mono,monospace;" />
            </td>
          </tr>`;
      })
      .join('');
    updatePlannerTotal();
  }

  function openPlannerModal() {
    renderPlannerTable();
    document.getElementById('plannerModal').classList.remove('hidden');
  }

  // Theme & Parallel UI Style (Default: dark + github)
  const THEME_KEY = 'superEventLedger_theme_v1';
  const UI_STYLE_KEY = 'superEventLedger_uiStyle_v1';

  const SVG_SUN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const SVG_MOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    const btn = document.getElementById('btnToggleTheme');
    if (btn) btn.innerHTML = isDark ? SVG_SUN : SVG_MOON;
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  }

  function applyUiStyle(style) {
    const isGithub = style === 'github';
    document.documentElement.setAttribute('data-ui', isGithub ? 'github' : 'ledger');
    const btn = document.getElementById('btnToggleUiStyle');
    if (btn) btn.textContent = isGithub ? 'UI: GitHub' : 'UI: Sổ Tay';
    const titleEl = document.getElementById('brandTitle');
    if (titleEl) titleEl.textContent = isGithub ? 'Proplasma / SuperEventLedger' : 'SuperEventLedger';
    localStorage.setItem(UI_STYLE_KEY, isGithub ? 'github' : 'ledger');
  }

  function updateSyncBadge() {
    const btn = document.getElementById('btnSyncBadge');
    if (!btn || !Sync) return;
    const cfg = Sync.loadConfig();
    if (cfg.enabled && cfg.url && cfg.token) {
      btn.innerHTML = '<span class="status-dot status-online"></span> Đã nối Sheet';
    } else if (cfg.url && cfg.token) {
      btn.innerHTML = '<span class="status-dot status-ready"></span> Sẵn sàng nối';
    } else {
      btn.innerHTML = '<span class="status-dot status-offline"></span> Offline';
    }
  }

  // Event bindings
  function init() {
    applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
    applyUiStyle(localStorage.getItem(UI_STYLE_KEY) || 'github');

    document.getElementById('btnToggleTheme').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('btnToggleUiStyle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-ui') || 'github';
      applyUiStyle(current === 'github' ? 'ledger' : 'github');
    });

    document.getElementById('inflationInput').value = Store.getSettings().inflationPct;

    Logger.subscribe(renderDebugModal);
    renderDebugModal(Logger.getSnapshot());
    updateSyncBadge();

    // Always bind Debug Modal first so error reporting works even if initial render throws
    document.getElementById('btnOpenDebug').addEventListener('click', () => {
      renderDebugModal(Logger.getSnapshot());
      document.getElementById('debugModal').classList.remove('hidden');
    });

    try {
      renderAll();
    } catch (err) {
      Logger.captureError('init.renderAll', err);
      showToast('Lỗi khởi tạo giao diện: ' + err.message, true);
    }

    if (Sync) {
      const cfg = Sync.loadConfig();
      if (cfg.enabled && cfg.url && cfg.token) {
        Sync.pullFromSheet(cfg)
          .then((remoteData) => {
            Store.importJson(JSON.stringify(remoteData));
            renderAll();
            updateSyncBadge();
            showToast('🔄 Đã đồng bộ dữ liệu mới nhất từ Google Sheet.');
          })
          .catch((err) => {
            Logger.captureError('sync.autoPull', err);
            showToast('Không thể tự động kéo từ Google Sheet: ' + err.message, true);
          });
      }
    }

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        runAction('switchTab:' + btn.dataset.tab, () => switchTab(btn.dataset.tab));
      });
    });

    // Quick search & Multi-factor search
    document.getElementById('quickSearchInput').addEventListener('input', () => renderQuickSearch());
    document.getElementById('btnToggleMultiSearch').addEventListener('click', () => {
      const panel = document.getElementById('multiSearchPanel');
      const isHidden = panel.classList.toggle('hidden');
      document.getElementById('btnToggleMultiSearch').textContent = isHidden ? 'Tìm kiếm đa tác nhân' : 'Ẩn đa tác nhân';
      renderQuickSearch();
    });
    ['msNameInput', 'msRelationInput', 'msAmountInput'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => renderQuickSearch());
    });
    document.getElementById('btnResetMultiSearch').addEventListener('click', () => {
      document.getElementById('msNameInput').value = '';
      document.getElementById('msRelationInput').value = '';
      document.getElementById('msAmountInput').value = '';
      renderQuickSearch();
    });
    document.getElementById('btnClearQuickSearch').addEventListener('click', () => {
      document.getElementById('quickSearchInput').value = '';
      renderQuickSearch();
    });
    document.getElementById('inflationInput').addEventListener('change', (e) => {
      runAction('changeInflation', () => {
        Store.setInflationPct(e.target.value);
        renderQuickResultCard();
      });
    });
    document.getElementById('quickSearchSuggestions').addEventListener('click', (e) => {
      const chip = e.target.closest('.person-chip');
      if (!chip) return;
      runAction('selectQuickPerson:' + chip.dataset.charId, () => {
        selectedCharId = chip.dataset.charId;
        renderQuickSearch();
      });
    });

    // History filters
    ['historySearch', 'historyFilterYear', 'historyFilterDir', 'historyFilterEvent', 'historyFilterType'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderHistory);
      document.getElementById(id).addEventListener('change', renderHistory);
    });

    // Characters filters
    ['charSearch', 'charFilterRelation', 'charFilterInvite', 'charSortBy'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderCharacters);
      document.getElementById(id).addEventListener('change', renderCharacters);
    });

    document.getElementById('btnCopyInviteList').addEventListener('click', async () => {
      const chars = Store.getComputedCharacters();
      const relVal = document.getElementById('charFilterRelation').value;
      const inviteVal = document.getElementById('charFilterInvite').value;
      const q = Store.removeVietnameseTones(document.getElementById('charSearch').value);
      const list = chars.filter((c) => {
        if (relVal !== 'ALL' && c.relation !== relVal) return false;
        if (inviteVal === 'INVITE_BACK' && !(c.totalMeToThey > 0 && c.totalTheyToMe === 0)) return false;
        if (inviteVal === 'OWE_THEM' && !(c.diff > 0)) return false;
        if (q && !Store.removeVietnameseTones(`${c.id} ${c.name} ${c.relation} ${c.alias}`).includes(q)) return false;
        return true;
      });
      if (list.length === 0) return showToast('Không có nhân vật nào trong danh sách đang lọc.', true);
      const text = list
        .map((c, i) => `${i + 1}. ${c.name} (${c.relation}${c.alias ? ' - ' + c.alias : ''}) | Đã đi: ${formatVND(c.totalMeToThey)} | Họ đi: ${formatVND(c.totalTheyToMe)}`)
        .join('\n');
      const ok = await copyToClipboard(text);
      showToast(ok ? `Đã copy danh sách ${list.length} người vào clipboard!` : 'Không thể tự copy.', !ok);
    });

    // Table delegated actions
    document.addEventListener('click', (e) => {
      const editTxBtn = e.target.closest('[data-edit-tx]');
      if (editTxBtn) {
        e.stopPropagation();
        const tx = Store.getHistory().find((h) => h.txId === editTxBtn.dataset.editTx);
        if (tx) openTxModal(tx);
        return;
      }

      const delTxBtn = e.target.closest('[data-del-tx]');
      if (delTxBtn) {
        e.stopPropagation();
        const txId = delTxBtn.dataset.delTx;
        if (confirm(`Xóa giao dịch ${txId}?`)) {
          runAction('deleteTx:' + txId, () => {
            Store.deleteTransaction(txId);
            renderAll();
            showToast('Đã xóa giao dịch.');
            if (Sync && Sync.loadConfig().enabled) {
              Sync.pushDeleteTx(txId)
                .then(() => showToast('☁️ Đã xóa trên Google Sheet.'))
                .catch((err) => {
                  Logger.captureError('sync.pushDeleteTx', err, { txId });
                  showToast('Lỗi đồng bộ xóa lên Sheet: ' + err.message, true);
                });
            }
          });
        }
        return;
      }

      const editCharBtn = e.target.closest('[data-edit-char]');
      if (editCharBtn) {
        e.stopPropagation();
        openCharModal(editCharBtn.dataset.editChar);
        return;
      }

      const delCharBtn = e.target.closest('[data-del-char]');
      if (delCharBtn) {
        e.stopPropagation();
        if (confirm('Xóa nhân vật này khỏi danh bạ?')) {
          runAction('deleteChar:' + delCharBtn.dataset.delChar, () => {
            Store.deleteCharacter(delCharBtn.dataset.delChar);
            if (selectedCharId === delCharBtn.dataset.delChar) selectedCharId = null;
            renderAll();
            showToast('Đã xóa nhân vật.');
          });
        }
        return;
      }

      const jumpRow = e.target.closest('[data-jump-char]');
      if (jumpRow && activeTab === 'characters') {
        selectedCharId = jumpRow.dataset.jumpChar;
        switchTab('quick-search');
        renderQuickSearch();
        return;
      }

      const analyticsRow = e.target.closest('[data-analytics-char]');
      if (analyticsRow) {
        selectedCharId = analyticsRow.dataset.analyticsChar;
        switchTab('quick-search');
        renderQuickSearch();
      }
    });

    // Add Transaction Modal
    document.getElementById('btnAddTx').addEventListener('click', () => openTxModal());
    document.getElementById('btnAddTxFromHistory').addEventListener('click', () => openTxModal());
    document.getElementById('btnCloseTxModal').addEventListener('click', closeTxModal);
    document.getElementById('btnCancelTxModal').addEventListener('click', closeTxModal);

    // Auto-fill relation/alias if typing an existing unique name
    document.getElementById('txNameInput').addEventListener('change', (e) => {
      const val = Store.removeVietnameseTones(e.target.value);
      const matches = Store.getComputedCharacters().filter(
        (c) => Store.removeVietnameseTones(c.name) === val
      );
      if (matches.length === 1) {
        document.getElementById('txRelationInput').value = matches[0].relation;
        document.getElementById('txAliasInput').value = matches[0].alias || '';
      }
    });

    document.getElementById('txTypeInput').addEventListener('change', (e) => {
      document.getElementById('giftDescGroup').classList.toggle('hidden', e.target.value !== 'Hiện vật');
    });

    document.querySelectorAll('.chip-amount').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('txAmountInput').value = btn.dataset.val;
      });
    });

    document.getElementById('txForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runAction('saveTransaction', () => {
        const form = e.target;
        const direction = form.querySelector('input[name="txDirection"]:checked').value;
        const saved = Store.addOrUpdateTransaction({
          txId: document.getElementById('txIdInput').value || null,
          name: document.getElementById('txNameInput').value,
          relation: document.getElementById('txRelationInput').value,
          alias: document.getElementById('txAliasInput').value,
          direction,
          date: document.getElementById('txDateInput').value,
          eventType: document.getElementById('txEventInput').value,
          giftType: document.getElementById('txTypeInput').value,
          giftDesc: document.getElementById('txGiftDescInput').value,
          amount: document.getElementById('txAmountInput').value,
          note: document.getElementById('txNoteInput').value,
          proxyOrGroup: document.getElementById('txProxyGroupInput').value
        });
        selectedCharId = saved.characterId;
        closeTxModal();
        renderAll();
        showToast('Đã lưu giao dịch ' + saved.txId);

        if (Sync && Sync.loadConfig().enabled) {
          Sync.pushUpsertTx(saved)
            .then((remoteData) => {
              Store.importJson(JSON.stringify(remoteData));
              renderAll();
              updateSyncBadge();
              showToast('☁️ Đã đồng bộ lên Google Sheet.');
            })
            .catch((err) => {
              Logger.captureError('sync.pushUpsertTx', err, { txId: saved.txId });
              showToast('Đã lưu ở máy, nhưng lỗi đẩy lên Sheet: ' + err.message, true);
            });
        }
      });
    });

    // Edit Character Modal
    document.getElementById('btnCloseCharModal').addEventListener('click', () => {
      document.getElementById('charModal').classList.add('hidden');
    });
    document.getElementById('btnCancelCharModal').addEventListener('click', () => {
      document.getElementById('charModal').classList.add('hidden');
    });
    document.getElementById('charForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runAction('updateCharacter', () => {
        Store.updateCharacter(
          document.getElementById('editCharId').value,
          document.getElementById('editCharName').value,
          document.getElementById('editCharRelation').value,
          document.getElementById('editCharAlias').value
        );
        document.getElementById('charModal').classList.add('hidden');
        renderAll();
        showToast('Đã cập nhật thông tin nhân vật.');
        if (Sync && Sync.loadConfig().enabled) {
          Sync.pushImportAll(JSON.parse(Store.exportJson()))
            .then(() => showToast('Đã đồng bộ cập nhật nhân vật lên Google Sheet.'))
            .catch((err) => {
              Logger.captureError('sync.updateCharacter', err);
              showToast('Lỗi đồng bộ nhân vật lên Sheet: ' + err.message, true);
            });
        }
      });
    });

    // Data Dropdown
    const dropdownMenu = document.getElementById('dataMenuDropdown');
    document.getElementById('btnDataMenu').addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => dropdownMenu.classList.add('hidden'));

    document.getElementById('btnExportJson').addEventListener('click', () => {
      runAction('exportJson', () => {
        const blob = new Blob([Store.exportJson()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `SuperEventLedger-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Đã xuất file JSON.');
      });
    });

    document.getElementById('btnImportJson').addEventListener('click', () => {
      document.getElementById('fileImportInput').click();
    });
    document.getElementById('fileImportInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        runAction('importJson', () => {
          Store.importJson(reader.result);
          selectedCharId = null;
          renderAll();
          showToast('Đã nhập dữ liệu JSON thành công.');
        });
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnSeedData').addEventListener('click', () => {
      if (confirm('Nạp lại dữ liệu mẫu sẽ thay thế dữ liệu hiện tại. Tiếp tục?')) {
        runAction('resetSeed', () => {
          Store.resetSeed();
          selectedCharId = null;
          renderAll();
          showToast('Đã nạp lại dữ liệu mẫu.');
        });
      }
    });

    document.getElementById('btnClearData').addEventListener('click', () => {
      if (confirm('Xóa toàn bộ dữ liệu hiện tại? Hành động này không thể hoàn tác.')) {
        runAction('clearAllData', () => {
          Store.clearAllData();
          selectedCharId = null;
          renderAll();
          showToast('Đã xóa toàn bộ dữ liệu.');
        });
      }
    });

    document.getElementById('btnOpenPlanner').addEventListener('click', openPlannerModal);

    // Quick Readable Text Export / Import Modal
    async function copyToClipboard(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      }
    }

    function openTextModal(prefillExport) {
      const box = document.getElementById('textSyncBox');
      box.value = prefillExport ? Store.exportReadableText() : '';
      document.getElementById('textSyncModal').classList.remove('hidden');
    }

    document.getElementById('btnOpenTextModal').addEventListener('click', () => openTextModal(true));
    document.getElementById('btnImportHistoryText').addEventListener('click', () => openTextModal(false));
    document.getElementById('btnCloseTextModal').addEventListener('click', () => {
      document.getElementById('textSyncModal').classList.add('hidden');
    });
    document.getElementById('btnCancelTextModal').addEventListener('click', () => {
      document.getElementById('textSyncModal').classList.add('hidden');
    });
    document.getElementById('btnLoadTextExport').addEventListener('click', () => {
      document.getElementById('textSyncBox').value = Store.exportReadableText();
    });
    document.getElementById('btnCopyTextModal').addEventListener('click', async () => {
      const txt = document.getElementById('textSyncBox').value;
      if (!txt.trim()) return showToast('Chưa có nội dung để copy.', true);
      const ok = await copyToClipboard(txt);
      showToast(ok ? 'Đã copy toàn bộ vào clipboard!' : 'Không thể tự copy, hãy chọn và copy thủ công.', !ok);
    });
    document.getElementById('btnCopyHistoryText').addEventListener('click', async () => {
      const txt = Store.exportReadableText();
      if (!txt.trim()) return showToast('Sổ đang trống.', true);
      const ok = await copyToClipboard(txt);
      showToast(ok ? 'Đã copy toàn bộ sổ dạng Text vào clipboard!' : 'Không thể tự copy.', !ok);
    });
    document.getElementById('btnImportTextSubmit').addEventListener('click', () => {
      runAction('importReadableText', () => {
        const count = Store.importReadableText(document.getElementById('textSyncBox').value);
        document.getElementById('textSyncModal').classList.add('hidden');
        renderAll();
        showToast(`Đã nhập ${count} dòng giao dịch vào sổ!`);
      });
    });
    document.getElementById('btnClosePlannerModal').addEventListener('click', () => {
      document.getElementById('plannerModal').classList.add('hidden');
    });
    document.getElementById('btnCancelPlannerModal').addEventListener('click', () => {
      document.getElementById('plannerModal').classList.add('hidden');
    });
    document.getElementById('btnResetPlanner').addEventListener('click', () => {
      plannerSelections.clear();
      renderPlannerTable();
    });
    document.getElementById('plannerSearchInput').addEventListener('input', renderPlannerTable);
    document.getElementById('plannerTableBody').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-planner-check]');
      if (chk) {
        const cid = chk.dataset.plannerCheck;
        if (chk.checked) {
          plannerSelections.set(cid, Number(chk.dataset.defaultAmt) || 300000);
        } else {
          plannerSelections.delete(cid);
        }
        renderPlannerTable();
        return;
      }
      const amtInput = e.target.closest('[data-planner-amt]');
      if (amtInput) {
        plannerSelections.set(amtInput.dataset.plannerAmt, Number(amtInput.value) || 0);
        updatePlannerTotal();
      }
    });

    // Sync Modal
    function openSyncModal() {
      const cfg = Sync.loadConfig();
      document.getElementById('syncUrlInput').value = cfg.url;
      document.getElementById('syncTokenInput').value = cfg.token;
      document.getElementById('syncEnabledInput').checked = cfg.enabled;
      document.getElementById('syncLastInfo').textContent = cfg.lastSyncedAt
        ? 'Lần đồng bộ gần nhất: ' + cfg.lastSyncedAt
        : 'Chưa từng đồng bộ với Google Sheet.';
      document.getElementById('syncModal').classList.remove('hidden');
    }

    function readSyncFormCfg() {
      return {
        url: document.getElementById('syncUrlInput').value,
        token: document.getElementById('syncTokenInput').value,
        enabled: document.getElementById('syncEnabledInput').checked,
        lastSyncedAt: Sync.loadConfig().lastSyncedAt
      };
    }

    document.getElementById('btnSyncBadge').addEventListener('click', openSyncModal);
    document.getElementById('btnOpenSyncModal').addEventListener('click', openSyncModal);
    document.getElementById('btnCloseSyncModal').addEventListener('click', () => {
      document.getElementById('syncModal').classList.add('hidden');
    });
    document.getElementById('btnCancelSyncModal').addEventListener('click', () => {
      document.getElementById('syncModal').classList.add('hidden');
    });

    document.getElementById('btnSaveSyncConfig').addEventListener('click', () => {
      runAction('saveSyncConfig', () => {
        Sync.saveConfig(readSyncFormCfg());
        updateSyncBadge();
        document.getElementById('syncModal').classList.add('hidden');
        showToast('Đã lưu cấu hình đồng bộ Google Sheet.');
      });
    });

    document.getElementById('btnPullFromSheet').addEventListener('click', async () => {
      try {
        Logger.logBreadcrumb('sync.manualPull');
        const cfg = Sync.saveConfig(readSyncFormCfg());
        const remoteData = await Sync.pullFromSheet(cfg);
        Store.importJson(JSON.stringify(remoteData));
        selectedCharId = null;
        renderAll();
        updateSyncBadge();
        document.getElementById('syncModal').classList.add('hidden');
        showToast('✅ Đã kéo dữ liệu từ Google Sheet về Web!');
      } catch (err) {
        Logger.captureError('sync.manualPull', err);
        showToast('Lỗi kéo từ Sheet: ' + err.message, true);
      }
    });

    document.getElementById('btnPushToSheet').addEventListener('click', async () => {
      if (!confirm('Đẩy toàn bộ dữ liệu hiện tại trên Web lên ghi đè Google Sheet?')) return;
      try {
        Logger.logBreadcrumb('sync.manualPush');
        const cfg = Sync.saveConfig(readSyncFormCfg());
        const localObj = JSON.parse(Store.exportJson());
        const remoteData = await Sync.pushImportAll(localObj, cfg);
        Store.importJson(JSON.stringify(remoteData));
        renderAll();
        updateSyncBadge();
        document.getElementById('syncModal').classList.add('hidden');
        showToast('✅ Đã đẩy toàn bộ dữ liệu lên Google Sheet!');
      } catch (err) {
        Logger.captureError('sync.manualPush', err);
        showToast('Lỗi đẩy lên Sheet: ' + err.message, true);
      }
    });
    document.getElementById('btnCloseDebugModal').addEventListener('click', () => {
      document.getElementById('debugModal').classList.add('hidden');
    });
    document.getElementById('btnClearDebugLog').addEventListener('click', () => {
      Logger.clearAll();
      showToast('Đã xóa log lỗi.');
    });
    document.getElementById('btnSimulateError').addEventListener('click', () => {
      try {
        throw new Error('Lỗi thử nghiệm từ Debug Panel');
      } catch (err) {
        Logger.captureError('debug.simulateError', err, { test: true });
        showToast('Đã ghi nhận 1 lỗi thử nghiệm.', true);
      }
    });
    document.getElementById('btnCopyDebugReport').addEventListener('click', async () => {
      const report = Logger.buildMarkdownReport(Store.getGlobalKpis());
      try {
        await navigator.clipboard.writeText(report);
        showToast('Đã copy Debug Report vào clipboard!');
      } catch (_) {
        prompt('Copy báo cáo lỗi bên dưới:', report);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
