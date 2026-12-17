/**
 * Quick Error & Breadcrumb Logger for SuperEventLedger (DevMode Local).
 * Captures uncaught errors, promise rejections, and the last 20 user actions
 * so the user can copy a 1-click Markdown debug report.
 */
(function (global) {
  const MAX_BREADCRUMBS = 20;
  const MAX_ERRORS = 30;
  const LOG_STORAGE_KEY = 'superEventLedger_debugLog_v1';

  const state = {
    errors: [],
    breadcrumbs: [],
    listeners: []
  };

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(LOG_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.errors)) state.errors = parsed.errors.slice(0, MAX_ERRORS);
      if (Array.isArray(parsed.breadcrumbs)) state.breadcrumbs = parsed.breadcrumbs.slice(0, MAX_BREADCRUMBS);
    } catch (_) {
      // Ignore corrupt debug storage
    }
  }

  function persist() {
    try {
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify({
        errors: state.errors,
        breadcrumbs: state.breadcrumbs
      }));
    } catch (_) {
      // Ignore quota errors
    }
  }

  function notify() {
    state.listeners.forEach((fn) => {
      try {
        fn(getSnapshot());
      } catch (_) {
        // Avoid recursive error loops
      }
    });
  }

  function logBreadcrumb(action, detail) {
    state.breadcrumbs.unshift({
      time: new Date().toISOString(),
      action: String(action || 'unknown'),
      detail: detail !== undefined ? detail : null
    });
    if (state.breadcrumbs.length > MAX_BREADCRUMBS) {
      state.breadcrumbs.length = MAX_BREADCRUMBS;
    }
    persist();
    notify();
  }

  function captureError(context, err, extra) {
    const message = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error && err.stack ? err.stack : '(no stack trace)';
    const entry = {
      id: 'ERR-' + Date.now(),
      time: new Date().toISOString(),
      context: String(context || 'runtime'),
      message,
      stack,
      extra: extra !== undefined ? extra : null
    };
    state.errors.unshift(entry);
    if (state.errors.length > MAX_ERRORS) {
      state.errors.length = MAX_ERRORS;
    }
    persist();
    notify();
    return entry;
  }

  function clearAll() {
    state.errors = [];
    state.breadcrumbs = [];
    persist();
    notify();
  }

  function getSnapshot() {
    return {
      errors: state.errors.slice(),
      breadcrumbs: state.breadcrumbs.slice()
    };
  }

  function subscribe(fn) {
    if (typeof fn === 'function') state.listeners.push(fn);
  }

  function buildMarkdownReport(appSummary) {
    const lines = [
      '### SuperEventLedger Debug Report (DevMode Local)',
      `- **Generated**: ${new Date().toISOString()}`,
      `- **UserAgent**: ${navigator.userAgent}`,
      `- **App Summary**: ${JSON.stringify(appSummary || {})}`,
      '',
      `#### Errors (${state.errors.length})`
    ];

    if (state.errors.length === 0) {
      lines.push('_Không có lỗi nào được ghi nhận._');
    } else {
      state.errors.forEach((e, idx) => {
        lines.push(`**#${idx + 1} [${e.time}] (${e.context})**: ${e.message}`);
        lines.push('```');
        lines.push(e.stack);
        if (e.extra) lines.push('Extra: ' + JSON.stringify(e.extra));
        lines.push('```');
      });
    }

    lines.push('');
    lines.push(`#### Recent Breadcrumbs (${state.breadcrumbs.length})`);
    lines.push('```json');
    lines.push(JSON.stringify(state.breadcrumbs, null, 2));
    lines.push('```');
    return lines.join('\n');
  }

  // Global error listeners
  global.addEventListener('error', function (event) {
    captureError('window.onerror', event.error || event.message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
  });

  global.addEventListener('unhandledrejection', function (event) {
    captureError('unhandledrejection', event.reason || 'Unhandled Promise Rejection');
  });

  loadPersisted();

  global.AppLogger = {
    logBreadcrumb,
    captureError,
    clearAll,
    getSnapshot,
    subscribe,
    buildMarkdownReport
  };
})(window);
