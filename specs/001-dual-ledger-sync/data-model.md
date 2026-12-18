# Data Model: SuperEventLedger

## 1. Unified JSON Exchange Schema (`version: 1`)
Both `DevMode-SimulationLocal` and `RunOnGoogleSheet-GoogleAppScript` use this exact schema for Export/Import and Sync API:

```json
{
  "version": 1,
  "settings": {
    "inflationPct": 0
  },
  "characters": [
    {
      "id": "NV001",
      "name": "Nguyễn Xuân Giang",
      "relation": "Đồng Niên",
      "alias": ""
    }
  ],
  "history": [
    {
      "txId": "GD0001",
      "date": "2026-12-18",
      "characterId": "NV001",
      "name": "Nguyễn Xuân Giang",
      "relation": "Đồng Niên",
      "alias": "",
      "direction": "ME_TO_THEY",
      "eventType": "Đám cưới",
      "giftType": "Tiền mặt",
      "giftDesc": "",
      "amount": 300000,
      "note": "Đám Cưới cu Giang",
      "timestamp": "",
      "evidenceUrl": ""
    }
  ]
}
```

## 2. Sheet Mapping (`RunOnGoogleSheet-GoogleAppScript`)

### Sheet 1: `Nhân Vật`
Columns `A:J`:
`ID` | `Tên` | `Quan hệ` | `Ghi chú / Biệt danh` | `Tổng Tôi đi họ` | `Tổng Họ đi tôi` | `Chênh lệch` | `Trạng thái cân bằng` | `Số lần GD` | `Cập nhật gần nhất`

### Sheet 2: `Lịch Sử`
Columns `A:M`:
`Mã GD` | `Ngày` | `Mã NV` | `Tên` | `Quan hệ` | `Ghi chú NV` | `Chiều` | `Dịp / Sự kiện` | `Hình thức` | `Mô tả quà` | `Giá trị (VNĐ)` | `Ghi chú sự kiện` | `Timestamp chính xác` | `Bằng chứng / Ảnh`
*(Note: `M` is `Timestamp chính xác`, `N` is `Bằng chứng / Ảnh` — 14 columns `A:N`)*

### Sheet 3: `Tìm Kiếm Nhanh`
- Input cells:
  - `B3`: Từ khóa tìm kiếm (Tên / Quan hệ / Biệt danh) hoặc chọn từ Dropdown danh sách Nhân Vật (`B4`)
  - `E3`: `% Trượt giá` (mặc định `0`)
- Output summary block (`A6:F10`): Hồ sơ, Tổng Tôi đi họ, Tổng Họ đi tôi, Chênh lệch, Gợi ý mức tối thiểu (`roundTo50k(L_gần_nhất * (1 + pct/100))`).
- Output history table (`A13:G...`): Lịch sử chi tiết các lần qua lại của nhân vật được chọn.

### Sheet 4 (Hidden/Utility): `_DebugLog`
Columns `A:E`: `Timestamp` | `Hàm` | `Thông báo lỗi` | `Stack Trace` | `Dữ liệu tóm tắt`

## 3. Validation & Business Rules
- Composite Person Key: `normalize(name) + "|" + normalize(relation) + "|" + normalize(alias)` (Vietnamese diacritic-insensitive).
- `direction`: `'ME_TO_THEY'` (Sheet label: `Tôi đi họ`) | `'THEY_TO_ME'` (Sheet label: `Họ đi tôi`).
- `amount`: Non-negative number (`>= 0`).
- Cannot delete a Character if referenced by any row in `Lịch Sử`.
