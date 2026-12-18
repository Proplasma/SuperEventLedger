# Quickstart Validation Guide

## Scenario 1: Local Web App (Offline & Personal Data)
1. Run `start-local.bat` (or open `DevMode-SimulationLocal/index.html`).
2. Verify Dark Mode is active by default and all 12 characters / 15 transactions load.
3. Search `Hiếu` in `Tìm Kiếm Nhanh` -> verify `Đào Đức Hiếu (Đồng Niên · Hiếu Màu)` shows `500.000 ₫` total `Tôi đi họ`.

## Scenario 2: Google Sheet Setup
1. Create a new Google Sheet, open **Extensions > Apps Script**.
2. Paste `Code.gs`, `Sidebar.html`, and `JsonModal.html` from `RunOnGoogleSheet-GoogleAppScript/`.
3. Reload Sheet, run `SuperEventLedger > Khởi tạo / Đồng bộ cấu trúc`.
4. Verify 3 tabs (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`) + `_DebugLog` are created.
5. Open `SuperEventLedger > Mở Sidebar Nhập Nhanh`, add a transaction -> verify `Lịch Sử` and `Nhân Vật` update automatically.

## Scenario 3: Two-Way Sync & JSON Exchange
1. In Apps Script, deploy as **Web App** (`Execute as: Me`, `Who has access: Anyone`) and set `SYNC_TOKEN` via `SuperEventLedger > Cài đặt Đồng bộ API`.
2. In `DevMode-SimulationLocal`, open `⚙ Dữ liệu > 🔗 Kết nối Google Sheet`, enter the Web App URL and Token, click **Kéo dữ liệu từ Sheet** or **Đẩy toàn bộ lên Sheet**.
3. Add a transaction in Local Web App -> verify it appears in Google Sheet `Lịch Sử`.
