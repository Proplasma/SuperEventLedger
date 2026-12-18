# Technical Debt Register

Danh sách các điểm nợ kỹ thuật (Technical Debt) đã biết và hướng xử lý trong các phiên bản sau:

## 1. Lưu trữ ảnh bằng chứng dạng Base64 trong `localStorage` (`reception.html`)
- **Hiện trạng**: Ảnh chụp phong bì có đóng dấu Time-mark được nén JPEG (`quality: 0.72`, `maxW: 720px`) và lưu tạm trong `localStorage`; khi đổ vào `Lịch Sử` chính hiện chỉ lưu cờ `[Photo Evidence Saved]` để tránh tràn quota 5MB của `localStorage`.
- **Rủi ro**: Nếu tiếp khách số lượng rất lớn (>50 phong bì có ảnh cùng lúc), `localStorage` có thể đầy.
- **Hướng xử lý**: Chuyển kho ảnh tạm của `reception.html` sang `IndexedDB` và tích hợp upload thẳng lên **Google Drive folder** thông qua Apps Script ở giai đoạn tối ưu tiếp theo.

## 2. Độ tương đồng tính năng giữa `WebApp.html` (GAS) và `DevMode-SimulationLocal`
- **Hiện trạng**: `RunOnGoogleSheet-GoogleAppScript/WebApp.html` là bản gọn cho điện thoại (KPI + Ghi nhận nhanh + Tìm Kiếm Nhanh), chưa có đầy đủ tab `Phân Tích Cháy Ví` và `Dự toán đi đám` như `DevMode-SimulationLocal/index.html`.
- **Hướng xử lý**: Tách logic UI dùng chung hoặc build script gộp `index.html` + `styles.css` + `app.js` thành 1 bundle tự động đưa vào `WebApp.html`.

## 3. Triển khai thủ công lên Google Apps Script
- **Hiện trạng**: Người dùng đang copy/paste thủ công `Code.gs`, `Sidebar.html`, `JsonModal.html`, `WebApp.html` vào trình soạn thảo Apps Script.
- **Hướng xử lý**: Có thể bổ sung cấu hình `@google/clasp` (tùy chọn) để đẩy code thẳng từ terminal lên Apps Script chỉ bằng 1 lệnh.

## 4. Thiếu bộ kiểm thử tự động End-to-End (E2E)
- **Hiện trạng**: Đã kiểm tra cú pháp JS bằng `node -c` và test logic `store.js` trên Node, nhưng chưa chạy kiểm thử DOM tự động trên trình duyệt thật (do Chrome Remote Debugging chưa bật).
- **Hướng xử lý**: Bổ sung unit test cho `store.js` và `app.js` (hoặc Playwright/Puppeteer smoke test) chạy trước mỗi lần commit.
