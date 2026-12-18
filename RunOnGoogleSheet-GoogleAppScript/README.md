# RunOnGoogleSheet-GoogleAppScript — Hướng dẫn Cài đặt & Đồng bộ

## 1. Cài đặt trên Google Sheets (5 phút)
1. Tạo một Google Sheet mới (ví dụ: `SuperEventLedger`).
2. Vào menu **Tiện ích mở rộng (Extensions) > Apps Script**.
3. Trong trình soạn thảo Apps Script:
   - Mở file `Code.gs` mặc định, xóa hết và dán toàn bộ nội dung từ [Code.gs](Code.gs).
   - Bấm dấu `+` bên cạnh **Tệp (Files) > HTML**, đặt tên chính xác là `Sidebar` (Apps Script tự thêm `.html`), dán nội dung từ [Sidebar.html](Sidebar.html).
   - Tạo thêm 1 tệp HTML nữa đặt tên là `JsonModal`, dán nội dung từ [JsonModal.html](JsonModal.html).
   - Tạo thêm 1 tệp HTML đặt tên là `WebApp`, dán nội dung từ [WebApp.html](WebApp.html) (giúp mở thẳng giao diện Web đẹp trên điện thoại khi truy cập URL Web App).
4. Nhấn **Lưu (Ctrl+S)**, quay lại Google Sheet và **F5 tải lại trang**.
5. Chờ vài giây sẽ thấy menu **🧧 SuperEventLedger** xuất hiện:
   - Chọn **⚙️ Khởi tạo / Sửa cấu trúc Sheet** và cấp quyền cho script chạy lần đầu.
   - Hệ thống tự động tạo 3 trang (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`) và sheet ẩn `_DebugLog`.

## 2. Kích hoạt Đồng bộ 2 Chiều với Web HTML Local (Tùy chọn)
Để dùng giao diện Web HTML đẹp ở `DevMode-SimulationLocal` nhưng **đọc/ghi thẳng vào Google Sheet**:
1. Trên Google Sheet, chọn **🧧 SuperEventLedger > 🔗 Cài đặt Mã Đồng Bộ API (Sync Token)** và nhập một mật khẩu bí mật của riêng bạn (ví dụ: `my-secret-2026`).
2. Quay lại trình soạn thảo **Apps Script**, bấm **Triển khai (Deploy) > Triển khai mới (New deployment)**:
   - Loại: **Ứng dụng web (Web app)**
   - Thực thi dưới dạng: **Tôi (Me)**
   - Người có quyền truy cập: **Bất kỳ ai (Anyone)** *(bảo vệ bằng `SYNC_TOKEN` bạn vừa đặt)*
3. Copy **URL ứng dụng web** (`https://script.google.com/macros/s/.../exec`).
4. Mở Web Local (`start-local.bat`), vào **⚙ Dữ liệu > 🔗 Kết nối Google Sheet**, dán **URL** và **Token** vào là xong!

## 3. Xuất / Nhập JSON thủ công
- Trên Google Sheet: **🧧 SuperEventLedger > 📤 Xuất / Nhập JSON Backup**.
- Trên Web Local: **⚙ Dữ liệu > ⬇ Xuất file JSON** hoặc **⬆ Nhập file JSON**.
- Hai bên dùng chung 1 định dạng JSON (`version: 1`) nên có thể chép qua lại bất kỳ lúc nào.
