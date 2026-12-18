# Error Log & Incident Postmortems

Ghi chép lại các lỗi thực tế đã gặp trong quá trình phát triển/vận hành để rút kinh nghiệm và tránh lặp lại.

---

## [ERR-001] Giao diện Web Local bị khóa cứng toàn bộ nút bấm (2026-12-18)
- **Triệu chứng**: Mở `DevMode-SimulationLocal/index.html` thấy dữ liệu vẫn hiện hoặc giao diện đứng im, không bấm được bất kỳ nút nào kể cả nút `Log` (`btnOpenDebug`).
- **Nguyên nhân gốc rễ**:
  1. Hàm `openPlannerModal` được khai báo bên trong `init()`, nhưng `renderAnalytics()` (ở scope ngoài) gọi tham chiếu `openPlannerModal` khi `renderAll()` chạy ở đầu `init()`.
  2. Gây ra `ReferenceError: openPlannerModal is not defined`, làm `init()` thoát sớm trước khi chạy tới đoạn gắn `addEventListener` cho các nút.
- **Cách đã sửa** (`commit 487d48a`):
  1. Đưa `openPlannerModal`, `renderPlannerTable`, `updatePlannerTotal` ra scope ngoài của `app.js`.
  2. Gắn sự kiện cho nút `btnOpenDebug` ngay đầu `init()` và bọc `renderAll()` trong `try/catch`.
- **Quy tắc phòng tránh**: Luôn khai báo các hàm modal/handler ở scope module; luôn bind `AppLogger` và nút `Log` trước khi thực thi bất kỳ hàm render nào; chạy smoke test DOM trước khi push.

---

## [ERR-002] Trang `reception.html` bị đơ do khai báo trùng `const amtCell` (2026-12-18)
- **Triệu chứng**: Toàn bộ nút trên `reception.html` không tương tác được.
- **Nguyên nhân gốc rễ**: Lặp dòng `const amtCell = ...` 2 lần trong `render()` gây `SyntaxError: Identifier 'amtCell' has already been declared`, khiến toàn bộ `<script>` nội tuyến không thể thực thi.
- **Cách đã sửa**: Xóa dòng khai báo trùng và bổ sung kiểm tra cú pháp `node -c` cho cả `<script>` nội tuyến trong file `.html` trước khi push.
