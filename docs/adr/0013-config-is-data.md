# ADR-13. Config chỉ là data; muốn hành vi khác thì thay extension (hanh chốt 21/12/2026)

*Thay câu "Mọi chính sách cấu hình được" trong `macro.md` (quyết định ngày 21/12/2026). Không thay ADR nào.*

- *Context*:
  - Bản 21/12/2026 chọn "mọi chính sách cấu hình được". Số knob trong config tăng nhanh: `steward.scope`, `steward.sensitivePaths`, `steward.onSensitive`, `publish`, `marker`, `maxDiffLines`, bốn key identity, `rulesPath`.
  - Pi bỏ tính năng và để người dùng cài package làm theo ý họ (R2). Permission là extension, không phải config (R4). Extension có sẵn cũng thay được (R6).
  - Tenet 4 của macro ("Bỏ bớt trước khi thêm") đòi mọi tùy chọn mới phải chứng minh là không giải được bằng extension.
- *Decision*:
  - Config chỉ chứa data: path, tên, threshold, tài khoản, chuỗi identity.
  - Config không chứa công tắc đổi cách một extension hoạt động. Muốn hành vi khác thì thay cả extension đó.
  - Ngoại lệ đã có ADR thì giữ nguyên: bật/tắt marker ([ADR-4](0004-hidden-marker.md)).
- *Evidence*: chưa có. Số config key sẽ đếm khi có `schema/settings.json`.
- *Consequences*:
  - Bỏ `steward.onSensitive` ([ADR-14](0014-steward-suggests-by-default.md)).
  - Mỗi extension có sẵn kèm một example trong `examples/` để người dùng copy ra và sửa.
