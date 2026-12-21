# ADR-13. Cấu hình chỉ là dữ liệu; muốn hành vi khác thì thay extension (hanh chốt 21/12/2026)

*Thay câu "Mọi chính sách cấu hình được" trong `macro.md` (quyết định ngày 21/12/2026). Không thay ADR nào.*

- *Bối cảnh*:
  - Bản 21/12/2026 chọn "mọi chính sách cấu hình được". Số núm cấu hình tăng nhanh: `steward.scope`, `steward.sensitivePaths`, `steward.onSensitive`, `publish`, `marker`, `maxDiffLines`, bốn khóa danh tính, `rulesPath`.
  - Pi bỏ tính năng và để người dùng cài gói làm theo ý họ (R2). Permission là extension, không phải cấu hình (R4). Extension có sẵn cũng thay được (R6).
  - Tenet 4 của macro ("Bỏ bớt trước khi thêm") đòi tùy chọn mới phải chứng minh không giải được bằng extension.
- *Quyết định*:
  - Cấu hình chỉ chứa dữ liệu: đường dẫn, tên, ngưỡng, tài khoản, chuỗi danh tính.
  - Cấu hình không chứa công tắc đổi cách một extension hoạt động. Muốn hành vi khác thì thay cả extension đó.
  - Ngoại lệ đã có ADR giữ nguyên: bật/tắt marker ([ADR-4](0004-hidden-marker.md)).
- *Bằng chứng*: chưa có. Số khóa cấu hình sẽ đếm khi có `schema/settings.json`.
- *Hệ quả*:
  - `steward.onSensitive` bỏ ([ADR-14](0014-steward-suggests-by-default.md)).
  - Mỗi extension có sẵn kèm một bản mẫu trong `examples/` để người dùng sao ra và sửa.
