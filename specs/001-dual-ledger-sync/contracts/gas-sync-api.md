# Contract: Google Apps Script Sync API (`doGet` / `doPost`)

## Authentication
Every request MUST include `token` matching `SYNC_TOKEN` stored in `PropertiesService.getScriptProperties()`.
If missing or mismatched, return:
```json
{ "ok": false, "error": "UNAUTHORIZED", "message": "Token đồng bộ không hợp lệ." }
```

## Endpoints

### 1. `GET ?action=pull&token=<TOKEN>`
Returns full ledger snapshot from Google Sheets:
```json
{
  "ok": true,
  "data": {
    "version": 1,
    "settings": { "inflationPct": 0 },
    "characters": [...],
    "history": [...]
  },
  "syncedAt": "2026-12-18T07:00:00.000Z"
}
```

### 2. `POST` (Content-Type: `text/plain;charset=utf-8`)
Body is JSON string:
- **Save/Update Transaction**:
  ```json
  { "token": "<TOKEN>", "action": "upsertTx", "payload": { ...txFields } }
  ```
- **Delete Transaction**:
  ```json
  { "token": "<TOKEN>", "action": "deleteTx", "txId": "GD0001" }
  ```
- **Full Replace / Import JSON**:
  ```json
  { "token": "<TOKEN>", "action": "importAll", "data": { "version": 1, "settings": ..., "characters": ..., "history": ... } }
  ```

All `POST` responses return `{ "ok": true, "data": <updatedFullSnapshot> }` so the Local Web UI stays 100% in sync with Sheet-assigned IDs and recomputed totals.
