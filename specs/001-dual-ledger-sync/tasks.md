---
description: "Task list for Dual-Mode Two-Way Gift Ledger & Database Sync"
---

# Tasks: Dual-Mode Two-Way Gift Ledger & Database Sync

**Input**: Design documents from `specs/001-dual-ledger-sync/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/gas-sync-api.md`

## Phase 1: Setup & Existing Baseline

- [x] T001 Create project structure (`DevMode-SimulationLocal/`, `RunOnGoogleSheet-GoogleAppScript/`, `start-local.bat`)
- [x] T002 Configure `.gitignore` to protect `*.local.js` and `*.local.json` personal data

---

## Phase 2: User Story 1 — Web HTML Local UI (Priority: P1) 🎯 MVP

**Goal**: Standalone browser ledger with 3 tabs, Dark Mode default, and local persistence.

- [x] T003 [US1] Implement `DevMode-SimulationLocal/index.html`, `styles.css` (Dark Mode default), `store.js`, `app.js`, `logger.js`
- [x] T004 [US1] Support local-only personal seed data via `DevMode-SimulationLocal/personal-seed.local.js`

---

## Phase 3: User Story 2 — Google Sheet + Apps Script Core (Priority: P1)

**Goal**: Full 3-tab Google Sheet automation (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`), Sidebar quick-entry, and `onEdit` auto-recalculation.

- [x] T005 [US2] Implement Sheet initializer (`setupSheets()`), formatting, and Data Validation dropdowns in `RunOnGoogleSheet-GoogleAppScript/Code.gs`
- [x] T006 [US2] Implement person disambiguation (`[Tên + Quan hệ + Biệt danh]`), two-way aggregation (`recomputeAllCharacters()`), and `onEdit` trigger in `RunOnGoogleSheet-GoogleAppScript/Code.gs`
- [x] T007 [US2] Implement `Tìm Kiếm Nhanh` sheet renderer (`renderQuickSearchOnSheet()`) with `roundTo50k` suggestion and history table in `RunOnGoogleSheet-GoogleAppScript/Code.gs`
- [x] T008 [P] [US2] Create Quick-Entry HTML Sidebar (`RunOnGoogleSheet-GoogleAppScript/Sidebar.html`) with Dark-friendly clean UI and `google.script.run` wiring

---

## Phase 4: User Story 3 & 4 — Two-Way Database Sync & Unified JSON (Priority: P2)

**Goal**: Link Local Web HTML directly to Google Sheet via token-protected `doGet`/`doPost` API and support unified JSON Export/Import on both sides.

- [x] T009 [US3] Implement `doGet(e)` (`pull`) and `doPost(e)` (`upsertTx`, `deleteTx`, `importAll`) + token management (`SYNC_TOKEN`) in `RunOnGoogleSheet-GoogleAppScript/Code.gs`
- [x] T010 [P] [US4] Create JSON Export/Import & Debug Report dialog (`RunOnGoogleSheet-GoogleAppScript/JsonModal.html`)
- [x] T011 [US3] Create Google Sheet Sync client (`DevMode-SimulationLocal/sync.js`) handling `pull`, `upsertTx`, `deleteTx`, and `importAll` with `text/plain` CORS-safe POST
- [x] T012 [US3] Add Sync Settings Modal & Sync status indicator to `DevMode-SimulationLocal/index.html`, `styles.css`, and `app.js`

---

## Phase 5: User Story 5 — Error Logging & Documentation (Priority: P3)

**Goal**: `_DebugLog` sheet + 1-click error report in Google Sheets and complete setup guide.

- [x] T013 [US5] Implement `_DebugLog` sheet logger (`logError_`) and menu viewer in `RunOnGoogleSheet-GoogleAppScript/Code.gs` and `JsonModal.html`
- [x] T014 [P] [US2] Write step-by-step setup, Web App deployment, and sync guide in `RunOnGoogleSheet-GoogleAppScript/README.md`
- [x] T015 Validate `DevMode-SimulationLocal` JS syntax and run `quickstart.md` verification checklist
