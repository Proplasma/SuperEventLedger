# Changelog

Tất cả các thay đổi đáng chú ý của dự án **SuperEventLedger** được ghi nhận tại đây.

## [0.7.3] - 2026-12-18
### Fixed
- **Code.gs (`recomputeAllCharacters`)**: Khắc phục lỗi lệch dòng khi ghi lại `txId`/`characterId` nếu trang `Lịch Sử` có dòng trống ở giữa.
- **WebApp.html**: Bổ sung hàm `esc()` chống lỗi HTML/XSS khi hiển thị tên và ghi chú.
- **store.js (`importReadableText`)**: Hỗ trợ phân cách bằng cả `2 Space` (`  `) lẫn `|` trong hộp thoại `Nhập Text` ở Sổ Chính, đồng thời chặn số tiền âm (`Math.max(0, ...)`).
- **app.js (`renderQuickResultCard`)**: Hiển thị thêm nhãn `Gửi hộ / Đi chung nhóm` (`proxyOrGroup`) trong bảng lịch sử chi tiết tại tab `Tìm Kiếm Nhanh`.
- **reception.html (`seekVideoAt`)**: Thu hồi `URL.revokeObjectURL` khi đóng hoặc đổi video đối soát để tránh rò rỉ bộ nhớ trình duyệt.

## [0.7.2] - 2026-12-18
### Fixed
- Khắc phục lỗi nghiêm trọng khi phân tích số tiền thập phân `1.5tr` / `1,5tr` bị tính nhầm thành `15.000.000đ` trong `store.js` và hợp nhất `reception.html` dùng chung `LedgerStore.parseAmountToken`.

## [0.7.1] - 2026-12-18
### Fixed
- Khắc phục lỗi `clearAllData()` bị ghi đè lại dữ liệu mẫu cá nhân ở lần tải trang tiếp theo (`store.js`).
- Bổ sung `escapeHtml` và chuyển sang event delegation trong `reception.html` (tránh lỗi HTML/XSS khi tên hoặc ghi chú chứa ký tự đặc biệt `<`, `>`, `'`, `"`).
- Dùng `item.id` ổn định cho cột `#` trong `reception.html` khi đang lọc trạng thái.
- Tự động đồng bộ lên Google Sheet khi chỉnh sửa thông tin Nhân Vật (`app.js`).
- Thông báo rõ khi bấm chip số tiền lúc ô gõ 1 dòng còn trống (`reception.html`).

## [0.7.0] - 2026-12-18
### Added
- **Live Demo GitHub Pages & Open-Source Ready** (`FR-020`): Thêm `.github/workflows/pages.yml` tự động deploy `DevMode-SimulationLocal` lên GitHub Pages, `CONTRIBUTING.md`, và `.github/ISSUE_TEMPLATE/` (`bug_report.md`, `feature_request.md`).
- **Lọc danh sách "Mời cỗ ngược lại"** (`FR-021`): Bổ sung bộ lọc `Mời cỗ ngược lại (Mình đã đi, họ chưa đi)` / `Cần đáp lễ` và nút `Copy danh sách` trong tab `Nhân Vật` (`ledger.html`, `app.js`).
- **In Biên bản Tổng kết Bàn tiệc (PDF)** (`FR-022`): Thêm nút `In Biên Bản (PDF)` trong `reception.html` xuất trang in sạch đẹp gồm tổng hợp theo nhóm, bảng kê chi tiết và phần ký xác nhận.

## [0.6.5] - 2026-12-18
### Added
- Trang trung gian **Chọn chế độ làm việc** (`DevMode-SimulationLocal/index.html`) hiển thị 3 thẻ chế độ kèm thống kê trực tiếp:
  1. **Sổ Chính & Tra Cứu 2 Chiều** (`ledger.html`)
  2. **Bàn Tiếp Nhận (Chưa bóc)** (`reception.html?mode=checkin`)
  3. **Kiểm Tiền & Video Giám Sát** (`reception.html?mode=speed`)
- Thêm nút `← Chế độ` trên cả `ledger.html` và `reception.html` để quay lại trang chọn chế độ bất cứ lúc nào.

## [0.6.4] - 2026-12-18
### Added
- Chức năng **Tìm kiếm đa tác nhân** trong tab `Tìm Kiếm Nhanh` (`index.html`, `app.js`, `store.js`): tìm kiếm đồng thời theo `Tên / Biệt danh`, `Quan hệ xã hội`, và `Số tiền` (hỗ trợ `300k`, `>=500k`, `200k-500k`), cập nhật `FR-018` trong `spec.md`.

## [0.6.3] - 2026-12-18
### Added
- **Âm thanh "Bíp" xác nhận** (`Web Audio API`) mỗi khi chụp & lưu thành công (hoặc tiếng trầm khi báo lỗi) trong `reception.html`, kèm nút `Bíp: Bật/Tắt`.
- **Xuất trọn bộ gói Bằng chứng (`.zip`)** không phụ thuộc thư viện ngoài: đóng gói `danh-sach.txt`, `danh-sach.json`, toàn bộ ảnh phong bì (`anh-phong-bi/001_TenKhach_300k.jpg`) và `video-giam-sat.webm` thành 1 file `.zip` duy nhất để cất Google Drive / ổ cứng.
- Cập nhật `FR-016` và `FR-017` trong `specs/001-dual-ledger-sync/spec.md`.

## [0.6.2] - 2026-12-18
### Added
- Hiển thị bộ đếm trực tiếp ngay tại thanh Ghim mối quan hệ (ngay tầm mắt người nhập ở cả chế độ Tiếp nhận & Kiểm tiền) trong `reception.html`: số phong bì thuộc **Nhóm đang ghim**, số **Tiếp nhận**, **Đã kiểm** và **Chờ kiểm**.

## [0.6.1] - 2026-12-18
### Added
- Tô sáng **màu xanh dương** trực tiếp lên các khoảng trắng đủ **2 lần Space (`  `)** (hoặc `|`) ngay bên trong ô nhập 1 dòng của `reception.html`, kèm dòng `Tách tự động` bên dưới để nhận biết tức thì khi gõ đủ dấu phân cách.

## [0.6.0] - 2026-12-18
### Added
- **Tự động lưu Video liên tục vào IndexedDB mỗi 2 giây** trong khi quay (`reception.html`), tránh mất video khi lỡ F5 hoặc sự cố trình duyệt, kèm cảnh báo `beforeunload` nếu đang quay.
- Tự động khôi phục nút tải Video gần nhất từ IndexedDB khi tải lại trang.
- Thêm **khung cảnh báo nhớ lưu video & nút xanh lá `💾 Lưu Video giám sát về máy (.webm)`** cố định ở đáy cột nhập liệu (bấm 1 chạm để dừng quay và tải thẳng file `.webm` về máy).

## [0.5.9] - 2026-12-18
### Added
- **Tự động quay Video giám sát song song khi bật Camera** (`chkAutoRecordVideo` mặc định Bật) trong `reception.html`.
- Hiển thị cột **Mốc Video / Giờ** thành **2 dòng rõ ràng**: dòng 1 ghi giờ đồng hồ thực tế (`08:06:15`), dòng 2 nhỏ hơn ghi nút mốc cắt từ video (`▶ Video 01:24`) để bấm vào là tua video kiểm tra ngay.

## [0.5.8] - 2026-12-18
### Added
- Bổ sung 2 cột đối soát **Tiếp nhận** (`☑ Đã ghi` / `☐ Chưa ghi`, tick tay được) và **Kiểm tiền** (`Đã kiểm` / `Chờ kiểm`) trong bảng `reception.html`.
- Tự động đối chiếu và ghép cặp bản ghi khi kiểm tiền nếu trùng tên với người đã ghi ở bàn tiếp nhận trước đó.

## [0.5.7] - 2026-12-18
### Changed
- Tối ưu lại toàn bộ bố cục `DevMode-SimulationLocal/reception.html` vừa khít **1 màn hình duy nhất (`100vh`)** không cần cuộn trang khi nhập liệu:
  - Khung Camera thu gọn chiều cao `156px`, thanh Ghim quan hệ & các nút chế độ nén gọn 1 dòng.
  - Hộp Hướng dẫn thu gọn thành nút `?` bật/tắt khi cần.
  - Bảng danh sách bên phải tự cuộn độc lập bên trong khung, giữ cố định hoàn toàn khu vực nhập liệu bên trái.

## [0.5.6] - 2026-12-18
### Added
- Thêm chế độ **Tiếp nhận (Chưa bóc)** tại sảnh trong `reception.html`:
  - Ghi siêu tốc **Tên + Nhóm đang ghim + Ghi chú** khi khách thả phong bì vào thùng (chưa cần biết số tiền), đánh dấu trạng thái `Chờ kiểm`.
  - Bảng danh sách có bộ lọc `Tất cả / Chờ kiểm tiền / Đã có tiền` và nút **+ Nhập tiền** trên từng dòng để cuối buổi chỉ cần tap chọn người, nhập tiền + chụp ảnh Cam / mốc Video là hoàn tất.
  - Khi đổ vào Sổ Chính sẽ chỉ đổ các phong bì đã kiểm tiền và giữ lại các phong bì còn `Chờ kiểm`.

## [0.5.5] - 2026-12-18
### Added
- Bổ sung chế độ **Enter nối tiếp (`Tên ↵ Tiền ↵ Ghi chú ↵ Lưu`)** song song với chế độ 1 dòng trong `reception.html`:
  - Tự chuẩn hóa số tiền (`100k` → `100.000`) và nhảy ô tự động khi nhấn `Enter`, kèm dòng xem trước `Đô | 100.000 | Tiền mặt`.
  - Hiệu ứng **sáng viền màu xanh lá** khi rê chuột (`:hover`) hoặc con trỏ (`:focus`) vào từng ô nhập.
  - Bấm nút tiền nhanh (`200k`..`5tr`) tự thay thế ngay số tiền cũ nếu lỡ gõ nhầm.
  - Thêm hộp hướng dẫn thao tác nhanh trực tiếp trên giao diện.

## [0.5.4] - 2026-12-18
### Added
- Nâng cấp trải nghiệm thực chiến cho `DevMode-SimulationLocal/reception.html`:
  - **Phân cách 2 dấu cách (`  `)** song song với `|` khi gõ chuỗi siêu tốc (`Đô  300k  bạn cũ`).
  - **Ghim Mối Quan Hệ** (`Đồng nghiệp`, `Bạn Bè Cấp 3`, `Đồng Niên`, `Họ hàng`, `Hàng Xóm`...) áp dụng cho cả 2 chế độ nhập.
  - **Chip tap nhanh số tiền** (`200k`..`5tr`) ngay trong chế độ nhập từng ô chi tiết.
  - **Quay Video toàn bộ quá trình (`MediaRecorder`)** lưu vào IndexedDB + tải file `.webm`, tự động gắn **mốc Phút:Giây (`▶ MM:SS`)** cho từng phong bì để bấm vào là tua video đến đúng cảnh giơ phong bì đó.

## [0.5.3] - 2026-12-18
### Added
- Nâng cấp `DevMode-SimulationLocal/reception.html` thành chế độ **Chụp & Ghi Siêu Tốc (300+ Phong Bì)**:
  - **Live Camera Viewfinder** (`getUserMedia`) hỗ trợ cả Webcam Laptop lẫn Camera sau/trước Điện thoại, kèm fallback chọn file ảnh.
  - **Nhập chuỗi 1 dòng + Enter**: Gõ `Tên | Số tiền | Ghi chú` (vd: `Đô | 300k | bạn đại học`) và nhấn `Enter` để tự động chụp khung hình, đóng dấu Time-mark + Tên + Số tiền lên ảnh và focus sẵn sang phong bì tiếp theo.
  - Chuyển kho lưu trữ ảnh bàn tiệc từ `localStorage` sang **IndexedDB** (`SuperEventLedger_ReceptionDB`) để lưu thoải mái 300–1000+ ảnh mà không lo tràn giới hạn 5MB.

## [0.5.2] - 2026-12-18
### Added
- Tính năng **Xuất / Nhập Text Nhanh** (`Tên | Số tiền | Sự kiện`, hỗ trợ `100k`, `1tr`, tự nhận diện dịp & chiều đi/nhận) với 1 chạm tự copy vào Clipboard điện thoại/máy tính (`Copy Text` & `Nhập Text` ở tab `Lịch Sử` và menu `Dữ liệu`).

## [0.5.1] - 2026-12-18
### Fixed
- Khắc phục lỗi `ReferenceError: openPlannerModal is not defined` trong `DevMode-SimulationLocal/app.js` làm treo quá trình khởi tạo `init()` và khóa toàn bộ nút bấm giao diện.
- Gắn sự kiện nút `Log` (`btnOpenDebug`) ngay đầu `init()` và bọc `renderAll()` trong `try/catch` để nút báo lỗi luôn hoạt động.

## [0.5.0] - 2026-12-18
### Added
- Bộ lọc theo **Năm** ở tab `Lịch Sử` và tab `Phân Tích`, kèm biểu đồ **Theo tháng (Mùa cao điểm)**.
- Công cụ **Dự toán đi đám cuối tuần** (`#plannerModal`): tick chọn nhiều nhân vật để tự động tính tổng tiền mặt cần chuẩn bị theo mức gợi ý.
- Trường **Gửi hộ / Đi chung nhóm** (`proxyOrGroup`) ở Web Local và cột `O` trên Google Sheet.
- Module **Sổ Tiếp Khách Bàn Tiệc** (`DevMode-SimulationLocal/reception.html`): nhập siêu tốc tại bàn, chụp ảnh phong bì đóng dấu **Time-mark**, và đổ hàng loạt vào `Lịch Sử` chính.
- Giao diện **Web App trực tiếp** trên Google Apps Script (`RunOnGoogleSheet-GoogleAppScript/WebApp.html` + `doGet()`).

## [0.4.0] - 2026-12-18
### Added
- Giao diện song song lấy cảm hứng từ **GitHub Repository** (`UI: GitHub` ↔ `UI: Sổ Tay`) trong `DevMode-SimulationLocal`.
- Thiết kế lại typography (`Be Vietnam Pro` + `JetBrains Mono` `tabular-nums`), bảng màu Obsidian, thay emoji bằng SVG nét mảnh.

## [0.3.0] - 2026-12-18
### Added
- Tab **Phân Tích Cháy Ví**: tổng chi (`Tôi đi họ`), tỷ lệ thu hồi, nhận xét tự động, biểu đồ theo Nhóm quan hệ & Dịp, Top nhân vật chi nhiều nhất.

## [0.2.0] - 2026-12-18
### Added
- Bộ đặc tả **Spec Kit** (`.specify/memory/constitution.md`, `specs/001-dual-ledger-sync/`).
- Mã nguồn **Google Sheets + Apps Script** (`RunOnGoogleSheet-GoogleAppScript/Code.gs`, `Sidebar.html`, `JsonModal.html`, `README.md`).
- Hệ thống **Đồng bộ 2 chiều Web Local ↔ Google Sheet** (`DevMode-SimulationLocal/sync.js`) qua API bảo vệ bằng `SYNC_TOKEN`.
- Cơ chế nạp dữ liệu cá nhân cục bộ an toàn (`personal-seed.local.js`, bị `.gitignore` chặn).

## [0.1.0] - 2026-12-18
### Added
- Khởi tạo bản Web Local `DevMode-SimulationLocal` với 3 tab (`Tìm Kiếm Nhanh`, `Lịch Sử`, `Nhân Vật`), Dark Mode mặc định, `AppLogger` 1-chạm và `start-local.bat`.
