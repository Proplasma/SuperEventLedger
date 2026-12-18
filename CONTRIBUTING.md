# Đóng góp cho SuperEventLedger

Cảm ơn bạn đã quan tâm và muốn đóng góp cải tiến cho **SuperEventLedger**.

## Cấu trúc mã nguồn
- `DevMode-SimulationLocal/`: Web App chạy trực tiếp trên trình duyệt (HTML/CSS/JS thuần, không cần bước build).
- `RunOnGoogleSheet-GoogleAppScript/`: Mã nguồn Google Apps Script (`Code.gs`, `Sidebar.html`, `JsonModal.html`, `WebApp.html`).
- `specs/001-dual-ledger-sync/`: Tài liệu đặc tả tính năng theo chuẩn Spec Kit.

## Cách chạy kiểm thử ở máy cá nhân
1. Clone repository về máy.
2. Chạy `start-local.bat` (Windows) hoặc mở server tĩnh:
   ```bash
   python -m http.server 8765 --directory DevMode-SimulationLocal
   ```
3. Mở `http://localhost:8765` trên trình duyệt.

## Quy trình gửi Pull Request (PR)
1. Fork repository và tạo branch mới từ `main` (ví dụ: `feat/ten-tinh-nang` hoặc `fix/ten-loi`).
2. Giữ code gọn gàng, không thêm dependency nặng nếu không thực sự cần thiết.
3. Kiểm tra cú pháp các tệp JavaScript trước khi commit (`node -c DevMode-SimulationLocal/*.js`).
4. Tuyệt đối **không commit dữ liệu cá nhân thật** (mọi tệp `*.local.js`, `*.local.json`, `*.local.md` đã được `.gitignore` chặn).
5. Mô tả rõ thay đổi và ảnh chụp màn hình (nếu sửa giao diện) trong Pull Request.
