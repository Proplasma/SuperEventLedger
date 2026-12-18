# Feature Specification: Dual-Mode Two-Way Gift Ledger & Database Sync

**Feature Branch**: `001-dual-ledger-sync`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Hệ thống ghi chép lịch sử đi phong bì, quà cáp 2 chiều (Tôi đi họ / Họ đi tôi) chạy song song cả bản Web HTML trên trình duyệt lẫn bản Google Sheet + Apps Script, liên kết chung database với nhau và hỗ trợ xuất/nhập JSON đồng nhất."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ghi nhận & Tra cứu Nhanh trên Giao diện Web Trình duyệt (Priority: P1)

Người dùng mở giao diện Web trên trình duyệt (chế độ tối mặc định để bảo vệ mắt) để ghi nhận nhanh một lần đi phong bì hoặc nhận phong bì/quà (cưới, tân gia, đầy tháng, hiếu/giỗ...), tra cứu tức thì theo Tên, Quan hệ xã hội hoặc Biệt danh để xem tổng kết 2 chiều và gợi ý mức tiền đi lại cho phải phép.

**Why this priority**: Đây là nhu cầu cốt lõi hằng ngày của người dùng khi chuẩn bị đi dự sự kiện hoặc kiểm tra lại nghĩa tình, đồng thời là môi trường thao tác nhanh, đẹp và dễ dùng nhất.

**Independent Test**: Có thể kiểm thử độc lập bằng cách mở ứng dụng Web ở chế độ offline/local, thêm mới 2 giao dịch 2 chiều cho cùng một người, sau đó tra cứu người đó tại mục Tìm Kiếm Nhanh để xác minh tổng kết và gợi ý mức đi lại.

**Acceptance Scenarios**:

1. **Given** người dùng đã có dữ liệu lịch sử với nhân vật "Nguyễn Bằng Đô (Đồng nghiệp)", **When** người dùng gõ "Do" (không dấu) vào ô Tìm Kiếm Nhanh, **Then** hệ thống hiển thị ngay thẻ hồ sơ của Nguyễn Bằng Đô kèm tổng Tôi đi họ, tổng Họ đi tôi, chênh lệch, và mức gợi ý tối thiểu dựa trên lần gần nhất họ đi mình (có tính % trượt giá cấu hình).
2. **Given** có 2 người trùng cả Tên và Quan hệ (ví dụ 2 "Bạn cấp 3" cùng tên "Hùng"), **When** người dùng nhập kèm Biệt danh/Ghi chú ("Hùng cận" vs "Hùng cao"), **Then** hệ thống tách biệt thành 2 nhân vật độc lập và không gộp nhầm số tiền.

---

### User Story 2 - Sử dụng & Quản lý Trực tiếp trên Google Sheet (Priority: P1)

Người dùng mở file Google Sheet chính thức gồm 3 trang (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`), có thể nhập liệu trực tiếp trên bảng tính hoặc qua bảng nhập nhanh bên cạnh (Sidebar), mọi số liệu tổng kết 2 chiều ở `Nhân Vật` và kết quả tra cứu ở `Tìm Kiếm Nhanh` tự động cập nhật chính xác.

**Why this priority**: Google Sheet là kho lưu trữ bền vững, dễ xem tổng thể dạng bảng và chia sẻ/sử dụng trên nhiều thiết bị mà không phụ thuộc máy tính cá nhân.

**Independent Test**: Mở một Google Sheet trống đã cài mã nguồn, chạy lệnh khởi tạo cấu trúc 3 trang, nhập 1 giao dịch vào `Lịch Sử` (hoặc qua Sidebar) và kiểm tra `Nhân Vật` tự động cộng tổng 2 chiều cũng như `Tìm Kiếm Nhanh` trả về đúng hồ sơ.

**Acceptance Scenarios**:

1. **Given** Google Sheet mới chưa có cấu trúc, **When** người dùng chọn lệnh khởi tạo từ menu tùy chỉnh, **Then** hệ thống tự động tạo đủ 3 trang chuẩn (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`), tiêu đề cột, định dạng tiền tệ và danh sách chọn (dropdown).
2. **Given** người dùng thêm hoặc sửa một dòng trong trang `Lịch Sử`, **When** dữ liệu được lưu, **Then** trang `Nhân Vật` tự động cập nhật tổng Tôi đi họ, tổng Họ đi tôi, chênh lệch và trạng thái cân bằng cho đúng nhân vật đó.
3. **Given** người dùng đang ở trang `Tìm Kiếm Nhanh` trên Google Sheet, **When** người dùng nhập/chọn tên nhân vật và điều chỉnh ô `% trượt giá`, **Then** bảng tính hiển thị ngay hồ sơ tóm tắt, mức gợi ý đi lại và danh sách lịch sử riêng của người đó.

---

### User Story 3 - Liên kết Database 2 Chiều giữa Web HTML và Google Sheet (Priority: P2)

Người dùng có thể cấu hình kết nối giữa giao diện Web HTML trên trình duyệt và Google Sheet trung tâm để mọi giao dịch ghi nhận trên Web đẹp được lưu thẳng vào Google Sheet, và dữ liệu sửa trên Google Sheet cũng được đồng bộ ngược về Web.

**Why this priority**: Giải quyết bài toán "dùng giao diện Web cho đẹp và tiện, nhưng dữ liệu vẫn nằm tập trung trên Google Sheet để dùng song song cả 2 bản không bị lệch".

**Independent Test**: Nhập URL đồng bộ và mã bảo mật của Google Sheet vào phần Cài đặt trên Web HTML, thực hiện thêm 1 giao dịch trên Web và kiểm tra dòng mới xuất hiện trên trang `Lịch Sử` của Google Sheet; sau đó thêm 1 dòng trên Google Sheet và bấm Đồng bộ trên Web để thấy dữ liệu mới.

**Acceptance Scenarios**:

1. **Given** người dùng đã nhập đúng liên kết kết nối và mã xác thực trên Web HTML, **When** người dùng bấm "Đồng bộ từ Google Sheet", **Then** toàn bộ danh sách Nhân Vật, Lịch Sử và cấu hình trên Web được cập nhật khớp với Google Sheet.
2. **Given** chế độ liên kết đang bật, **When** người dùng thêm, sửa hoặc xóa giao dịch trên Web HTML, **Then** thay đổi được đẩy lên Google Sheet và cập nhật lại trang `Nhân Vật` trên Sheet.
3. **Given** thiết bị đang mất kết nối mạng hoặc URL đồng bộ lỗi, **When** người dùng thao tác trên Web HTML, **Then** hệ thống thông báo lỗi rõ ràng, giữ nguyên dữ liệu an toàn ở bộ nhớ tạm trên trình duyệt và ghi lại nhật ký lỗi.

---

### User Story 4 - Xuất & Nhập Dữ liệu JSON Chuẩn Chung (Priority: P2)

Người dùng có thể xuất toàn bộ dữ liệu sổ cái ra tệp JSON chuẩn từ cả Web HTML lẫn Google Sheet, và nhập lại tệp JSON đó sang phiên bản còn lại để sao lưu hoặc chuyển dữ liệu thủ công bất kỳ lúc nào.

**Why this priority**: Đảm bảo tính an toàn dữ liệu, khả năng sao lưu độc lập và phương án dự phòng khi không dùng đồng bộ trực tiếp.

**Independent Test**: Xuất tệp JSON từ bản Web HTML, đem tệp đó nhập vào Google Sheet (hoặc ngược lại) và xác minh số lượng nhân vật, giao dịch và tổng tiền 2 chiều khớp 100%.

**Acceptance Scenarios**:

1. **Given** người dùng đang có dữ liệu trên Google Sheet, **When** người dùng chọn chức năng Xuất JSON từ menu của Sheet, **Then** hệ thống cung cấp nội dung/tệp JSON đúng chuẩn chung để sao lưu hoặc nạp vào bản Web HTML.
2. **Given** người dùng có tệp JSON hợp lệ, **When** người dùng nhập tệp này vào Web HTML hoặc Google Sheet, **Then** hệ thống xác thực định dạng, nạp đầy đủ dữ liệu và tự động tính lại toàn bộ bảng tổng kết.

---

### User Story 5 - Nhật ký Lỗi Nhanh & Sẵn sàng Mở rộng (Priority: P3)

Khi phát sinh bất kỳ lỗi nào ở bản Web hoặc bản Google Sheet, người dùng có thể sao chép báo cáo lỗi chi tiết chỉ với 1 chạm để gửi khắc phục nhanh; đồng thời cấu trúc bảng giữ sẵn các trường thông tin cần thiết cho module ghi phong bì kèm ảnh và dấu thời gian ở giai đoạn sau.

**Why this priority**: Tăng tốc độ xử lý sự cố trong quá trình sử dụng thực tế và tránh phải sửa lại cấu trúc dữ liệu khi mở rộng tính năng.

**Independent Test**: Kích hoạt 1 lỗi thử nghiệm trên Web hoặc Google Sheet, kiểm tra nhật ký lỗi ghi nhận đầy đủ ngữ cảnh và nút sao chép báo cáo hoạt động.

**Acceptance Scenarios**:

1. **Given** có lỗi xảy ra khi thao tác trên Web HTML, **When** người dùng mở mục Debug và bấm "Copy Debug Report", **Then** toàn bộ thông tin lỗi và 20 thao tác gần nhất được sao chép vào bộ nhớ tạm.
2. **Given** có lỗi xảy ra trong xử lý tự động của Google Sheet, **When** người dùng mở mục xem báo cáo lỗi từ menu Sheet, **Then** hệ thống hiển thị danh sách lỗi gần nhất kèm chi tiết để sao chép.

### Edge Cases

- Khi nhập tệp JSON sai cấu trúc hoặc thiếu trường bắt buộc: hệ thống từ chối ghi đè dữ liệu hiện tại và hiển thị thông báo lỗi cụ thể.
- Khi có 2 nhân vật cùng Tên và Quan hệ nhưng một người có Biệt danh còn một người để trống: hệ thống coi là 2 nhân vật riêng biệt.
- Khi xóa một Nhân Vật đang có giao dịch trong `Lịch Sử`: hệ thống chặn thao tác xóa để tránh tạo giao dịch mồ côi.
- Khi nhập sai mã xác thực khi đồng bộ Web ↔ Google Sheet: hệ thống từ chối truy cập dữ liệu và thông báo lỗi xác thực rõ ràng.
- Khi chưa từng có giao dịch chiều `Họ đi tôi` cho một người: mục Tìm Kiếm Nhanh hiển thị thông báo chưa có mốc đối chiếu thay vì gợi ý `0 đ`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST định danh mỗi nhân vật bằng cặp `[Tên + Quan hệ xã hội]` kết hợp trường `Ghi chú / Biệt danh` để phân biệt trường hợp trùng cả tên và quan hệ.
- **FR-002**: Hệ thống MUST ghi nhận giao dịch theo 2 chiều (`Tôi đi họ` và `Họ đi tôi`), hỗ trợ đa dạng dịp (`Đám cưới`, `Tân gia`, `Đầy tháng`, `Hiếu / Giỗ`, `Sinh nhật`, `Khác`) và phân biệt `Tiền mặt` với `Hiện vật` (kèm mô tả quà và giá trị quy đổi).
- **FR-003**: Hệ thống MUST tự động tổng hợp cho từng nhân vật: Tổng Tôi đi họ, Tổng Họ đi tôi, Chênh lệch (`Tổng Họ đi tôi - Tổng Tôi đi họ`), Trạng thái cân bằng, Số lần giao dịch và Ngày cập nhật gần nhất.
- **FR-004**: Chức năng `Tìm Kiếm Nhanh` MUST hỗ trợ tìm theo Tên, Quan hệ hoặc Biệt danh (không phân biệt dấu tiếng Việt trên Web), hiển thị tổng kết 2 chiều, lịch sử chi tiết và tính mức gợi ý tối thiểu dựa trên lần gần nhất họ đi mình nhân với hệ số `(1 + % trượt giá)`, làm tròn đến bội số `50.000đ`.
- **FR-005**: Phiên bản Web HTML MUST chạy được trực tiếp trên trình duyệt không cần cài đặt phức tạp, mặc định hiển thị giao diện Tối (Dark Mode) kèm nút chuyển Sáng/Tối và lưu trạng thái cục bộ.
- **FR-006**: Phiên bản Google Sheet MUST tự động khởi tạo được 3 trang (`Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh`), hỗ trợ nhập liệu qua bảng tính hoặc Sidebar, và tự động tính lại tổng hợp khi dữ liệu thay đổi.
- **FR-007**: Hai phiên bản Web HTML và Google Sheet MUST hỗ trợ liên kết dữ liệu 2 chiều qua điểm kết nối được bảo vệ bằng mã xác thực, cho phép đẩy giao dịch mới và kéo dữ liệu đồng bộ về Web.
- **FR-008**: Cả hai phiên bản MUST hỗ trợ Xuất và Nhập dữ liệu theo cùng một định dạng JSON thống nhất (`version`, `settings`, `characters`, `history`).
- **FR-009**: Bảng `Lịch Sử` ở cả hai phiên bản MUST hỗ trợ ghi chú `Gửi hộ / Đi chung nhóm` (trường `proxyOrGroup`) và dự phòng sẵn 2 cột (`Timestamp chính xác`, `Bằng chứng / Ảnh`) cho Module Sổ Tiếp Khách Bàn Tiệc.
- **FR-010**: Cả hai phiên bản MUST tích hợp cơ chế ghi nhận lỗi và sao chép nhanh báo cáo lỗi phục vụ chẩn đoán sự cố.
- **FR-011**: Hệ thống Web MUST hỗ trợ lọc và phân tích chi tiêu theo **Năm** (và tháng cao điểm) tại tab `Lịch Sử` và `Phân Tích`.
- **FR-012**: Hệ thống Web MUST cung cấp công cụ **Dự toán cuối tuần** cho phép chọn nhiều nhân vật sắp đi đám để tự động tra mức gợi ý và cộng tổng số tiền mặt cần chuẩn bị.
- **FR-013**: Module **Sổ Tiếp Khách Bàn Tiệc** (`reception.html`) MUST chạy độc lập trên trình duyệt, cho phép nhập nhanh phong bì, chụp ảnh/tải ảnh bằng chứng có đóng dấu thời gian (Time-mark), và xuất/đổ hàng loạt vào `Lịch Sử`.
- **FR-014**: Google Apps Script `doGet()` MUST trả về giao diện Web App HTML hoàn chỉnh khi truy cập trực tiếp không kèm tham số API `?action=pull`, giúp người dùng mở và thao tác trên điện thoại mọi lúc.
- **FR-015**: Hệ thống Web MUST hỗ trợ Xuất & Nhập nhanh dạng văn bản dễ đọc (`Tên | Số tiền | Sự kiện`, hỗ trợ `100k`/`1tr`) kèm thao tác sao chép 1 chạm vào Clipboard.
- **FR-016**: Module Sổ Tiếp Khách & Kiểm Phong Bì (`reception.html`) MUST phát âm thanh xác nhận ngắn (Web Audio beep, có nút bật/tắt) mỗi khi chụp và lưu thành công một phong bì.
- **FR-017**: Module Sổ Tiếp Khách (`reception.html`) MUST hỗ trợ xuất trọn bộ gói Bằng chứng dạng `.zip` (gồm danh sách `.txt`/`.json`, toàn bộ ảnh phong bì đặt tên theo `STT_TenKhach_SoTien.jpg`, và video giám sát `.webm` nếu có) để sao lưu lên Google Drive hoặc ổ cứng.
- **FR-018**: Tab `Tìm Kiếm Nhanh` MUST hỗ trợ chế độ **Tìm kiếm đa tác nhân** cho phép lọc đồng thời theo `Tên / Biệt danh`, `Quan hệ` và `Số tiền` (hỗ trợ khớp chính xác `300k`, so sánh `>=500k` và khoảng `200k-500k`).
- **FR-019**: Trang khởi đầu (`index.html`) MUST đóng vai trò trang trung gian chọn 3 chế độ làm việc (`Sổ Chính`, `Bàn Tiếp Nhận (Chưa bóc)`, `Kiểm Tiền & Video Giám Sát`) kèm số liệu tóm tắt trực tiếp và nút quay lại chọn chế độ trên các trang con.
- **FR-020**: Dự án MUST cung cấp bản Live Demo tĩnh sẵn sàng triển khai qua GitHub Pages (chỉ dùng dữ liệu mẫu mặc định, tách biệt hoàn toàn dữ liệu cá nhân) kèm `CONTRIBUTING.md` và Issue Templates cho cộng đồng.
- **FR-021**: Tab `Nhân Vật` MUST hỗ trợ bộ lọc nhanh **Mời cỗ ngược lại** (lọc các nhân vật mình từng đi họ nhưng chưa có lượt họ đi lại mình) kèm nút xuất/copy danh sách mời theo nhóm quan hệ.
- **FR-022**: Module Sổ Tiếp Khách & Kiểm Tiền (`reception.html`) MUST hỗ trợ xuất **Biên bản Tổng kết Bàn tiệc** dạng trang in / lưu PDF sạch đẹp (gồm tổng số phong bì, tổng tiền thu theo nhóm, số lượng chờ kiểm/chưa khớp tiếp nhận, và phần ký xác nhận).

### Key Entities

- **Nhân Vật (Character)**: Đại diện cho một cá nhân trong mạng lưới quan hệ; gồm mã định danh (`ID`), `Tên`, `Quan hệ`, `Ghi chú / Biệt danh`, cùng các chỉ số tổng hợp 2 chiều được tính tự động.
- **Lịch Sử Giao Dịch (Transaction)**: Đại diện cho một lần đi hoặc nhận phong bì/quà; gắn với một `Nhân Vật`, gồm `Mã GD`, `Ngày`, `Chiều`, `Dịp`, `Hình thức`, `Mô tả quà`, `Giá trị (VNĐ)`, `Ghi chú sự kiện`, và 2 trường dự phòng (`Timestamp chính xác`, `Bằng chứng / Ảnh`).
- **Cấu Hình (Settings)**: Lưu các tham số dùng chung như `% trượt giá` phục vụ tính toán gợi ý.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Người dùng tra cứu được hồ sơ 2 chiều và mức gợi ý đi lại của một người bất kỳ trong vòng dưới 5 giây kể từ khi mở ứng dụng.
- **SC-002**: Người dùng ghi nhận xong một giao dịch phong bì/quà mới (bao gồm tạo mới nhân vật nếu chưa có) trong vòng dưới 20 giây.
- **SC-003**: Dữ liệu khi đồng bộ 2 chiều hoặc xuất/nhập JSON giữa Web HTML và Google Sheet đạt độ khớp 100% về số lượng nhân vật, số giao dịch và tổng tiền 2 chiều.
- **SC-004**: Người dùng cài đặt và khởi tạo thành công cấu trúc 3 trang trên Google Sheet mới trong vòng dưới 5 phút theo hướng dẫn đi kèm.
- **SC-005**: Khi phát sinh lỗi, người dùng lấy được báo cáo lỗi đầy đủ để gửi sửa trong vòng 1 lần bấm.

## Assumptions

- Người dùng có tài khoản Google cá nhân để tạo Google Sheet và triển khai Apps Script Web App khi dùng tính năng đồng bộ trực tuyến.
- Đồng bộ giữa Web HTML và Google Sheet thực hiện theo mô hình người dùng chủ động thao tác hoặc tự động đồng bộ khi lưu giao dịch (không yêu cầu đồng bộ thời gian thực đa người dùng cùng lúc).
- Module Sổ ghi phong bì bàn tiệc kèm chụp ảnh và dấu thời gian là tính năng mở rộng cho giai đoạn sau, chưa triển khai trong phạm vi bản này ngoài việc chuẩn bị sẵn 2 cột dữ liệu trong `Lịch Sử`.
