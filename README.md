# SuperEventLedger

**Hệ thống quản lý, đối soát và lưu trữ bằng chứng phong bì, quà cáp sự kiện theo mô hình 2 chiều.**

- **Live Demo (Trình duyệt)**: [https://proplasma.github.io/SuperEventLedger/](https://proplasma.github.io/SuperEventLedger/)
  - Sổ Chính: [https://proplasma.github.io/SuperEventLedger/ledger.html](https://proplasma.github.io/SuperEventLedger/ledger.html)
  - Bàn Tiếp Nhận & Kiểm 300 Phong Bì: [https://proplasma.github.io/SuperEventLedger/reception.html](https://proplasma.github.io/SuperEventLedger/reception.html)
- **Đóng góp mã nguồn**: Xem [CONTRIBUTING.md](CONTRIBUTING.md)

SuperEventLedger giải quyết bài toán ghi chép truyền thống trong các dịp cưới hỏi, tân gia, đầy tháng, hiếu hỉ: biết chính xác tổng chi (`Tôi đi họ`), tổng thu (`Họ đi tôi`), chênh lệch nghĩa tình của từng người, gợi ý mức đi lại hợp lý theo thời giá, và hỗ trợ quy trình tiếp nhận – kiểm tiền số lượng lớn (300+ phong bì) có ảnh chụp, dấu thời gian và video giám sát đối soát.

---

## Tính năng cốt lõi

### 1. Sổ cái 2 chiều & Định danh chính xác
- **Định danh chống trùng lặp**: Kết hợp cặp khóa `[Tên + Quan hệ xã hội]` cùng trường `Ghi chú / Biệt danh` để tách biệt hoàn toàn các trường hợp trùng cả tên lẫn nhóm quan hệ.
- **Đa dạng sự kiện & hình thức**: Hỗ trợ đầy đủ các dịp (`Đám cưới`, `Tân gia`, `Đầy tháng`, `Hiếu / Giỗ`, `Sinh nhật`, `Khác`), phân biệt `Tiền mặt` và `Hiện vật` (kèm mô tả và giá trị quy đổi), cùng trường `Gửi hộ / Đi chung nhóm`.
- **Tra cứu tức thì & Tìm kiếm đa tác nhân**: Tìm kiếm không dấu tiếng Việt theo tên, quan hệ hoặc biệt danh; hỗ trợ chế độ **Tìm kiếm đa tác nhân** lọc đồng thời theo `Tên + Quan hệ + Số tiền` (`300k`, `>=500k`, `200k-500k`); hiển thị tổng kết 2 chiều, lịch sử chi tiết và **mức gợi ý tối thiểu** dựa trên lần gần nhất họ đi mình nhân với hệ số `% trượt giá` (làm tròn đến bội số `50.000đ`).

### 2. Phân tích tài chính & Dự toán sự kiện
- **Phân tích chi tiêu**: Thống kê tổng chi, tỷ lệ thu hồi, trung bình mỗi lượt, mệnh giá phổ biến nhất, biểu đồ tỷ trọng theo **Nhóm quan hệ**, **Dịp sự kiện**, **Tháng cao điểm**, và lọc theo **Năm**.
- **Dự toán đi đám cuối tuần**: Chọn danh sách những người sắp dự tiệc để tự động lấy mức gợi ý và tính tổng tiền mặt cần chuẩn bị trước.

### 3. Bàn Tiếp Nhận & Kiểm Tiền Siêu Tốc (`reception.html`)
Thiết kế vừa khít **1 màn hình (`100vh`)** không cần cuộn trang, tối ưu cho quy trình thực tế tại tiệc:
- **Giai đoạn 1 — Tiếp nhận tại sảnh (Chưa bóc)**: Ghi nhanh `Tên + Nhóm quan hệ đang ghim` khi khách thả phong bì vào thùng, đánh dấu trạng thái `Chờ kiểm`.
- **Giai đoạn 2 — Kiểm tiền cuối buổi**:
  - Hỗ trợ **2 kiểu nhập nhanh**: gõ 1 dòng ngăn cách bằng **2 dấu cách** (`Đô  300k  cùng phòng`, tự tô sáng vùng 2 Space màu cam để tránh gõ thiếu) hoặc **Enter nối tiếp** qua 3 ô (`Tên ↵ Tiền ↵ Ghi chú`).
  - **Live Camera & Video giám sát**: Tự động bật quay Video toàn bộ quá trình kiểm tiền, lưu liên tục mỗi 2 giây vào `IndexedDB` chống mất dữ liệu; mỗi phong bì được chụp ảnh đóng dấu Time-mark và gắn mốc **`▶ MM:SS`** để bấm vào là tua video đến đúng cảnh giơ phong bì đó.
  - **Cột đối soát 2 chiều**: Hiển thị rõ `Tiếp nhận (Đã ghi / Chưa ghi)` và `Kiểm tiền (Đã kiểm / Chờ kiểm)`, tự động ghép cặp nếu trùng tên với người đã tiếp nhận ở sảnh.
  - **Phản hồi âm thanh & Đóng gói bằng chứng**: Phát tiếng "Bíp" xác nhận khi lưu thành công và cho phép xuất 1 file **`.zip`** duy nhất chứa `danh-sach.txt`, `danh-sach.json`, toàn bộ ảnh (`anh-phong-bi/*.jpg`) và `video-giam-sat.webm`.

### 4. Trang chọn chế độ & Kiến trúc song song: Web Local & Google Sheets
- **Trang trung gian chọn chế độ (`index.html`)**: Khi mở ứng dụng, người dùng chọn ngay 1 trong 3 chế độ làm việc (`Sổ Chính`, `Bàn Tiếp Nhận (Chưa bóc)`, `Kiểm Tiền & Video Giám Sát`) kèm số liệu tóm tắt trực tiếp.
- **Web Local (`DevMode-SimulationLocal`)**: Chạy trực tiếp trên trình duyệt không cần cài đặt công cụ build, hỗ trợ 2 giao diện song song (`UI: GitHub` và `UI: Sổ Tay`), chế độ Tối mặc định, `Copy Text` nhanh dạng chữ đọc hiểu được (`Tên | Số tiền | Sự kiện`), Xuất/Nhập JSON chuẩn chung và hệ thống `Debug Report` 1 chạm.
- **Google Sheets + Apps Script (`RunOnGoogleSheet-GoogleAppScript`)**: Tự động khởi tạo 3 trang (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`) + `_DebugLog`; hỗ trợ Sidebar nhập liệu, giao diện `WebApp.html` mở trực tiếp trên điện thoại, và API đồng bộ 2 chiều (`doGet` / `doPost`) bảo vệ bằng `SYNC_TOKEN` để Web Local đọc/ghi thẳng vào Google Sheet.

---

## Cấu trúc thư mục

```text
SuperEventLedger/
├── DevMode-SimulationLocal/          # Ứng dụng Web chạy local (HTML/CSS/JS thuần)
│   ├── index.html                    # Trang trung gian chọn 3 chế độ làm việc (Launcher)
│   ├── ledger.html                   # Giao diện Sổ Chính (4 tab + Đa tác nhân + Sync + Planner + Text/JSON)
│   ├── reception.html                # Giao diện Bàn Tiếp Nhận & Kiểm Tiền 300+ phong bì
│   ├── store.js                      # Lưu trữ LocalStorage, tính toán 2 chiều & parser Text
│   ├── sync.js                       # Client đồng bộ 2 chiều với Google Apps Script API
│   ├── logger.js                     # Ghi nhận lỗi toàn cục & 20 thao tác gần nhất
│   ├── app.js                        # Điều phối giao diện & sự kiện
│   └── styles.css                    # Hệ thống giao diện (GitHub Primer & Sổ Tay, Dark/Light)
├── RunOnGoogleSheet-GoogleAppScript/ # Mã nguồn cho Google Sheets & Apps Script
│   ├── Code.gs                       # Khởi tạo Sheet, onEdit, tính tổng, JSON API, _DebugLog
│   ├── Sidebar.html                  # Bảng nhập nhanh ngay trong Google Sheets
│   ├── JsonModal.html                # Hộp thoại Xuất/Nhập JSON & xem Log lỗi
│   ├── WebApp.html                   # Giao diện Web di động chạy trực tiếp trên Apps Script
│   └── README.md                     # Hướng dẫn cài đặt chi tiết cho Google Sheets
├── specs/001-dual-ledger-sync/       # Tài liệu đặc tả kỹ thuật theo chuẩn Spec Kit
├── start-local.bat                   # Script khởi chạy nhanh bản Web Local trên Windows
├── SPEC.md                           # Đặc tả tổng quan ban đầu
├── CHANGELOG.md                      # Lịch sử các phiên bản phát hành
├── TECHDEBT.md                       # Danh sách nợ kỹ thuật cần tối ưu
└── ERRORLOG.md                       # Nhật ký sự cố và cách khắc phục
```

---

## Hướng dẫn sử dụng

### Cách 1: Chạy bản Web Local (Khuyên dùng khi kiểm thử hoặc nhập tại bàn tiệc)
1. Trên Windows, nhấp đúp vào file `start-local.bat` ở thư mục gốc.
   - Nếu máy có Python, script tự khởi động server tại `http://localhost:8765` và in sẵn đường dẫn cho `Sổ Chính` (`http://localhost:8765`) và `Sổ Tiếp Khách` (`http://localhost:8765/reception.html`).
   - Lưu ý: Để trình duyệt cho phép bật **Live Camera** và **Quay Video** trên `reception.html`, hãy truy cập qua `http://localhost:8765/reception.html` (không dùng đường dẫn `file://`).
2. Dữ liệu cá nhân mẫu (nếu có) có thể đặt trong `DevMode-SimulationLocal/personal-seed.local.js` (đã được `.gitignore` chặn tuyệt đối để không đẩy lên GitHub).
3. Để sao lưu hoặc chuyển dữ liệu:
   - Vào **Dữ liệu > Xuất file JSON (Backup)** hoặc bấm **Copy Text** tại tab `Lịch Sử`.

### Cách 2: Cài đặt bản Google Sheets + Apps Script (Lưu trữ đám mây & đồng bộ 2 chiều)
1. Tạo một Google Sheet mới, mở **Tiện ích mở rộng > Apps Script**.
2. Sao chép nội dung các tệp trong `RunOnGoogleSheet-GoogleAppScript/` vào dự án Apps Script (`Code.gs`, `Sidebar.html`, `JsonModal.html`, `WebApp.html`).
3. Lưu lại, tải lại Google Sheet và chạy menu **SuperEventLedger > Khởi tạo / Sửa cấu trúc Sheet**.
4. *(Tùy chọn đồng bộ với Web Local)*: Cài **Mã Đồng Bộ API (Sync Token)** trong menu Sheet, triển khai Apps Script dưới dạng **Web App**, sau đó nhập **Web App URL** và **Token** vào mục **Dữ liệu > Kết nối Google Sheet** trên Web Local.

Xem hướng dẫn chi tiết từng bước tại [RunOnGoogleSheet-GoogleAppScript/README.md](RunOnGoogleSheet-GoogleAppScript/README.md).

---

## Quản trị dự án & Đặc tả
- **Đặc tả & Kế hoạch (Spec Kit)**: [specs/001-dual-ledger-sync/spec.md](specs/001-dual-ledger-sync/spec.md)
- **Lịch sử thay đổi**: [CHANGELOG.md](CHANGELOG.md)
- **Nợ kỹ thuật**: [TECHDEBT.md](TECHDEBT.md)
- **Nhật ký lỗi đã xử lý**: [ERRORLOG.md](ERRORLOG.md)
