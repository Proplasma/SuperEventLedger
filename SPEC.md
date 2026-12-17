# SuperEventLedger — Đặc tả Hệ thống Theo dõi Phong bì & Quà cáp 2 Chiều

## 1. Tổng quan & Mục tiêu
**SuperEventLedger** là hệ thống ghi chép và đối soát lịch sử đi phong bì, quà cáp (cưới hỏi, tân gia, đầy tháng, hiếu/giỗ, sinh nhật...) theo **2 chiều** (`Tôi đi họ` và `Họ đi tôi`).
Mục tiêu cốt lõi là giúp người dùng nắm rõ tổng quan tài chính & nghĩa tình với từng người, từ đó đưa ra mức đi lại hợp lý, phải phép mỗi khi có dịp.

## 2. Kiến trúc & Cấu trúc Thư mục
Dự án được tổ chức thành 2 phiên bản tách biệt trong cùng workspace:

```text
SuperEventLedger/
├── SPEC.md                               # Tài liệu đặc tả này
├── DevMode-SimulationLocal/              # Bản Web App chạy local (HTML/CSS/JS thuần, lưu LocalStorage)
│   └── ...                               # Dùng để phát triển, kiểm thử nhanh nghiệp vụ & UI
└── RunOnGoogleSheet-GoogleAppScript/     # Bản chính thức chạy trên Google Sheets + Apps Script
    └── ...                               # Code .gs, HTML Sidebar, hướng dẫn cài đặt & khởi tạo Sheet
```

### Nguyên tắc đồng bộ
- `DevMode-SimulationLocal` là bản Web App độc lập mô phỏng chính xác 3 trang dữ liệu và logic tính toán của Google Sheet, giúp thử nghiệm nhanh mà không cần deploy lại Apps Script nhiều lần.
- Sau khi nghiệp vụ và luồng thao tác trên bản Local đã ổn định, toàn bộ logic chuẩn sẽ được port sang `RunOnGoogleSheet-GoogleAppScript`.

---

## 3. Mô hình Dữ liệu & 3 Trang Chính

### Trang 1: `Nhân Vật` (Danh bạ đối tượng)
Định danh mỗi người bằng cặp khóa chính **`[Tên + Quan hệ]`**, kết hợp **`Ghi chú / Biệt danh`** để phân biệt khi trùng cả Tên và Quan hệ (ví dụ: *Hùng - Bạn cấp 3 - Hùng cận* vs *Hùng - Bạn cấp 3 - Hùng cao*).

| Cột | Kiểu dữ liệu | Bắt buộc | Mô tả |
| :--- | :--- | :---: | :--- |
| `ID` | Text (Auto) | Có | Mã tự sinh để liên kết nội bộ ổn định (vd: `NV001`) |
| `Tên` | Text | Có | Họ tên người (vd: `Nguyễn Bằng Đô`, `Ngọc Huy`) |
| `Quan hệ` | Dropdown / Text | Có | Nhóm quan hệ (vd: `Đồng nghiệp`, `Bạn cấp 2`, `Bạn cấp 3`, `Họ hàng`, `Hàng xóm`, `Khác`) |
| `Ghi chú / Biệt danh` | Text | Không | Đặc điểm nhận diện khi trùng tên + quan hệ (vd: `làm phòng IT`, `Hùng cận`) |
| `Tổng Tôi đi họ` | Number (Auto) | Auto | Tổng giá trị (VNĐ) tất cả các lần mình đi họ |
| `Tổng Họ đi tôi` | Number (Auto) | Auto | Tổng giá trị (VNĐ) tất cả các lần họ đi mình |
| `Chênh lệch` | Number (Auto) | Auto | `Tổng Họ đi tôi - Tổng Tôi đi họ` |
| `Trạng thái cân bằng` | Text (Auto) | Auto | Hiển thị trực quan: `Cần đi lại (+X đ)` / `Mình đi nhiều hơn (-X đ)` / `Cân bằng` |
| `Số lần giao dịch` | Number (Auto) | Auto | Tổng số lần 2 bên qua lại |
| `Cập nhật gần nhất` | Date (Auto) | Auto | Ngày của giao dịch gần nhất |

---

### Trang 2: `Lịch Sử` (Nhật ký giao dịch 2 chiều)
Lưu toàn bộ các sự kiện phát sinh theo dòng thời gian.

| Cột | Kiểu dữ liệu | Bắt buộc | Mô tả |
| :--- | :--- | :---: | :--- |
| `Mã GD` | Text (Auto) | Có | Mã giao dịch tự sinh (vd: `GD0001`) |
| `Ngày` | Date | Có | Ngày diễn ra sự kiện (`YYYY-MM-DD` hoặc `DD/MM/YYYY`) |
| `Tên` | Text / Dropdown | Có | Tên nhân vật (chọn từ danh sách hoặc thêm mới nhanh) |
| `Quan hệ` | Text / Dropdown | Có | Quan hệ của nhân vật đó |
| `Ghi chú nhân vật` | Text | Không | Biệt danh/ghi chú nếu trùng tên + quan hệ |
| `Chiều` | Enum | Có | `Tôi đi họ` hoặc `Họ đi tôi` |
| `Dịp / Sự kiện` | Dropdown / Text | Có | `Đám cưới`, `Tân gia`, `Đầy tháng`, `Hiếu / Giỗ`, `Sinh nhật`, `Khác` |
| `Hình thức` | Enum | Có | `Tiền mặt` hoặc `Hiện vật` |
| `Mô tả quà` | Text | Không | Ghi rõ nếu là hiện vật (vd: `1 chỉ vàng`, `Bộ ấm chén`) hoặc lời chúc |
| `Giá trị (VNĐ)` | Number | Có | Số tiền mặt hoặc giá trị quy đổi ước tính của hiện vật |
| `Ghi chú sự kiện` | Text | Không | Địa điểm, đi chung nhóm, hoàn cảnh đặc biệt... |
| `Timestamp chính xác` | ISO Datetime | Không | Thời điểm ghi nhận chính xác (để trống ở Phase 1 nếu nhập tay, dùng cho Phase 2) |
| `Bằng chứng / Ảnh` | Text / URL | Không | Link ảnh phong bì hoặc dữ liệu ảnh bằng chứng (dành cho Module Mở rộng Phase 2) |

---

### Trang 3: `Tìm Kiếm Nhanh` (Tra cứu & Gợi ý mức đi lại)
Giao diện tra cứu nhanh theo **Tên**, **Quan hệ**, hoặc **Ghi chú/Biệt danh** (hỗ trợ tìm gần đúng / không dấu ở bản Web, filter tức thì ở bản Sheet).

#### Thông tin hiển thị khi chọn/tìm một Nhân Vật:
1. **Hồ sơ tóm tắt**: Tên, Quan hệ, Ghi chú/Biệt danh.
2. **Tổng kết 2 chiều**:
   - Tổng **Tôi đi họ**: `X VNĐ` (`n` lần)
   - Tổng **Họ đi tôi**: `Y VNĐ` (`m` lần)
   - **Chênh lệch (`Y - X`)**: Hiển thị rõ trạng thái (vd: *"Họ đang đi bạn nhiều hơn 500.000đ"* hoặc *"Bạn đang đi họ nhiều hơn 300.000đ"*).
3. **Gợi ý mức đi lại cho phải phép**:
   - Lấy mốc **lần gần nhất họ đi mình** (`L_gần_nhất`).
   - Áp dụng **Hệ số trượt giá / điều chỉnh (%)** có thể cấu hình (mặc định `0%`, người dùng có thể chỉnh `10%`, `20%`... tùy thời giá).
   - Công thức: `Gợi_ý_tối_thiểu = Làm_tròn_50k(L_gần_nhất × (1 + %_trượt_giá))`.
   - Nếu có chênh lệch tích lũy dương (`Họ đi tôi > Tôi đi họ`), hiển thị thêm mức **Bù cân bằng** để người dùng cân nhắc.
   - Nếu họ chưa từng đi mình: hiển thị thông báo *"Chưa có lịch sử họ đi bạn — cân nhắc mức phổ thông theo nhóm Quan hệ"*.
4. **Lịch sử chi tiết các lần qua lại**: Bảng liệt kê theo thời gian từ mới nhất đến cũ nhất của riêng nhân vật đó.

---

## 4. Yêu cầu Chi tiết cho Từng Phiên bản

### 4.1. `DevMode-SimulationLocal` (Web App Local)
- Chạy trực tiếp bằng cách mở `index.html` trên trình duyệt (không bắt buộc cài Node/build tool phức tạp, có thể kèm script server nhỏ nếu cần).
- Giao diện gồm 3 tab tương ứng 3 trang Sheet: **Tìm Kiếm Nhanh** (mặc định hoặc dễ truy cập nhất), **Lịch Sử**, **Nhân Vật**.
- Có nút **"+ Ghi nhận nhanh"** (Modal) cho phép nhập giao dịch mới, tự động tạo Nhân Vật mới nếu cặp `[Tên + Quan hệ + Ghi chú]` chưa tồn tại.
- Cho phép cấu hình **% trượt giá** ngay trên giao diện Tìm Kiếm Nhanh.
- Có bộ **Dữ liệu mẫu (Seed Data)** thực tế để test ngay, kèm tính năng **Reset / Export JSON / Import JSON** để sao lưu hoặc kiểm thử.

### 4.2. `RunOnGoogleSheet-GoogleAppScript` (Google Sheet + Apps Script)
- Cấu trúc 3 sheet chuẩn: `Nhân Vật`, `Lịch Sử`, `Tìm Kiếm Nhanh` (+ ô cấu hình `% trượt giá` trên trang `Tìm Kiếm Nhanh`).
- **Apps Script (`Code.gs`)**:
  - Tự động khởi tạo cấu trúc 3 sheet, header, formatting, Data Validation (dropdowns) qua menu tùy chỉnh trên Google Sheets (`SuperEventLedger > Khởi tạo / Đồng bộ cấu trúc`).
  - Tự động đồng bộ & tính tổng 2 chiều sang sheet `Nhân Vật` khi có thay đổi ở `Lịch Sử` (trigger `onEdit` hoặc nút đồng bộ).
  - **Sidebar Nhập liệu nhanh (HTML Service)**: Mở từ menu để nhập giao dịch mới nhanh chóng trên máy tính, tự động thêm nhân vật mới nếu chưa có.
  - Trang `Tìm Kiếm Nhanh` thiết kế dạng Form/Card trực quan ngay trên các ô Google Sheet: nhập Tên hoặc chọn từ dropdown -> tự động đổ ra Tổng kết 2 chiều, Gợi ý mức đi lại, và Bảng lịch sử chi tiết của người đó.
- Kèm file `README.md` hướng dẫn từng bước copy/paste vào Google Sheet & Apps Script.

---

## 5. Hệ thống Log lỗi nhanh (Quick Debug & Error Logger)
Để người dùng có thể gửi báo cáo lỗi chính xác cho lập trình viên sửa nhanh khi có sự cố:

### Trên `DevMode-SimulationLocal`
- Bắt lỗi toàn cục (`window.onerror`, `unhandledrejection`) và các hàm `try/catch` ở mọi thao tác nghiệp vụ (thêm/sửa/xóa, import/export, tính toán).
- Ghi lại **Action Breadcrumbs** (20 thao tác gần nhất của người dùng: tên action, timestamp, tham số tóm tắt).
- Nút **"Debug / Báo lỗi"** luôn sẵn sàng ở thanh công cụ (hiển thị badge số lượng lỗi nếu có):
  - Xem danh sách lỗi + stack trace.
  - Nút **"Copy Debug Report (1 chạm)"**: Copy toàn bộ báo cáo định dạng Markdown/JSON (gồm phiên bản, trình duyệt, danh sách lỗi, breadcrumbs, số lượng bản ghi hiện tại) để dán trực tiếp vào chat.
  - Nút **"Tạo lỗi test"** (tùy chọn trong panel Debug) để kiểm chứng logger hoạt động.

### Trên `RunOnGoogleSheet-GoogleAppScript`
- Mọi hàm Apps Script bọc `try/catch`, ghi lỗi vào sheet ẩn/phụ `_DebugLog` (Timestamp, Hàm, Thông báo lỗi, Stack trace, Dữ liệu đầu vào tóm tắt).
- Menu `SuperEventLedger > Xem / Copy Báo cáo Lỗi` mở hộp thoại hiển thị log mới nhất kèm nút copy nhanh.

---

## 6. Lộ trình Mở rộng (Phase 2 — Ghi nhớ để làm sau)
> **Lưu ý**: Chưa triển khai trong Phase 1, nhưng kiến trúc bảng `Lịch Sử` đã chừa sẵn cột `Timestamp chính xác` và `Bằng chứng / Ảnh`.

- **Module Sổ ghi Phong bì Bàn tiệc (Standalone Browser HTML)**:
  - Chạy độc lập như 1 file HTML trên điện thoại/máy tính bảng tại bàn tiếp khách (cải tiến sổ ghi tay truyền thống).
  - Nhập siêu tốc: Tên người gửi, Quan hệ/Nhóm, Số tiền/Quà.
  - **Chụp ảnh bằng chứng**: Dùng camera trình duyệt chụp trực tiếp phong bì/quà, tự động gắn **Time-mark (ngày giờ chính xác)** lên ảnh/bản ghi để làm bằng chứng đối chiếu.
  - Xuất/đồng bộ hàng loạt vào `Lịch Sử` của hệ thống chính.

