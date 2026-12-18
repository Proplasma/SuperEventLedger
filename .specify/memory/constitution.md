# SuperEventLedger Constitution

## Core Principles

### I. Dual-Environment Parity (Local First, Sheet Canonical)
Every core business rule, calculation (two-way totals, net balance, inflation-adjusted gift suggestion), and data schema MUST behave identically across `DevMode-SimulationLocal` (local browser app) and `RunOnGoogleSheet-GoogleAppScript` (Google Sheets + Apps Script). Google Sheet serves as the canonical central database when connected, while Local HTML MUST remain fully functional offline with seamless JSON sync.

### II. Unambiguous Person Identification
Every person MUST be uniquely identified by the composite key `[Name + Social Relationship]`, disambiguated by `Notes / Alias` when two people share both name and relationship. No transaction may be orphaned from a valid person profile.

### III. Simplicity & Zero-Friction UX
Both interfaces MUST prioritize fast data entry and instant lookup: zero mandatory build steps, Dark Mode default for eye comfort in the web UI, diacritic-insensitive Vietnamese search, and direct 3-tab parity (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`).

### IV. Observability & 1-Click Debuggability
Every runtime operation MUST be wrapped in structured error handling with breadcrumb tracking and a 1-click Debug Report exporter (Markdown/JSON on Web Local; `_DebugLog` sheet + menu dialog on Google Sheets) so defects can be diagnosed immediately.

### V. Forward-Compatible Schema
Data schemas MUST preserve optional fields (`Timestamp chính xác`, `Bằng chứng / Ảnh`) and a versioned JSON exchange format (`version: 1`) so future extensions (e.g., Phase 2 reception-desk photo-evidence quick-entry module) integrate without breaking existing ledgers.

## Architecture & Sync Constraints

- **Two-Folder Separation**: `DevMode-SimulationLocal/` holds standalone browser assets; `RunOnGoogleSheet-GoogleAppScript/` holds Google Apps Script (`.gs`, HTML services) and Sheet setup guides.
- **Unified JSON Contract**: Both environments MUST export and import the exact same JSON structure (`version`, `settings`, `characters`, `history`).
- **Two-Way Database Linking**: Google Apps Script exposes a token-protected JSON endpoint (`doGet` / `doPost`) so the local browser UI can read/write directly to the live Google Sheet when configured.

## Development Workflow

- Follow Spec-Driven Development (`speckit-constitution` → `speckit-specify` → `speckit-plan` → `speckit-tasks` → `speckit-implement`).
- Validate business logic and UI ergonomics in `DevMode-SimulationLocal` before porting or syncing to `RunOnGoogleSheet-GoogleAppScript`.
- Keep user-facing documentation, labels, and error messages in clear, natural Vietnamese.

## Governance

This constitution supersedes ad-hoc design choices. Any change to the core 3-sheet data model or JSON sync contract requires updating the specification and bumping the constitution version accordingly (MAJOR for breaking schema changes, MINOR for new principles/capabilities, PATCH for clarifications).

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
