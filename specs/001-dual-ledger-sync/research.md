# Research: Dual-Mode Two-Way Gift Ledger & Database Sync

## 1. Cross-Origin Sync between Local Browser HTML & Google Apps Script
- **Decision**: Expose `doGet(e)` and `doPost(e)` in Google Apps Script Web App (`Execute as: Me`, `Who has access: Anyone`) protected by a user-configured `SYNC_TOKEN` stored in `PropertiesService.getScriptProperties()`. Send `POST` requests from the browser with `Content-Type: text/plain;charset=utf-8` carrying a JSON string body.
- **Rationale**: Google Apps Script Web Apps do not answer `OPTIONS` CORS preflight requests. Sending `text/plain` makes `fetch()` a CORS simple request (no preflight), while `e.postData.contents` still delivers the full JSON payload to `doPost(e)`, and `ContentService.createTextOutput(...).setMimeType(ContentService.MimeType.JSON)` returns JSON cleanly.
- **Alternatives considered**:
  - *Google Sheets REST API v4 + OAuth2 in browser*: Requires Google Cloud Console project, OAuth consent screen, and token refresh flows — too heavy for a personal single-user ledger.
  - *JSONP*: Only supports `GET` and has URL length limits.

## 2. Google Sheet Formula & Apps Script Sync Strategy
- **Decision**: Store raw transactions in `Lịch Sử`, compute and materialize aggregated character summaries in `Nhân Vật` via Apps Script (`recomputeAllCharacters()`), and power `Tìm Kiếm Nhanh` using sheet formulas/Apps Script `onEdit` trigger + HTML Sidebar.
- **Rationale**: Materializing `Nhân Vật` in Apps Script ensures `doGet`/`doPost` API responses, Sidebar, and Sheet cells always share identical aggregation logic (including `[Tên + Quan hệ + Biệt danh]` disambiguation and `roundTo50k` suggestion).
- **Alternatives considered**:
  - *Pure `QUERY`/`SUMIFS` formulas*: Fragile when disambiguating composite keys with empty/non-empty `Ghi chú / Biệt danh` and harder to keep 100% identical to JS logic.

## 3. Privacy & Personal Data Isolation
- **Decision**: Keep `DevMode-SimulationLocal/personal-seed.local.js` git-ignored (`*.local.js` in `.gitignore`), while shipping generic demo data in `store.js` for the public repository.
- **Rationale**: Allows the user to test with real personal records locally without ever risking committing personal data to GitHub.
