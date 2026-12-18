# ADR-7. Gate là extension có sẵn, mặc định tắt; lõi có động từ `status` (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: Pi đẩy permission gate ra extension (R4). Gate sai sẽ chặn merge của cả đội.
- *Quyết định*: gate đóng gói sẵn, bật bằng một dòng cấu hình, mặc định tắt. Lõi thêm động từ `status`.
- *Bằng chứng*: luật gate là hàm thuần trên plan và resource; sửa lõi nhỏ, số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Hệ quả*: gate là năng lực có sẵn, không phải bản sắc bắt buộc; chất lượng gate đo riêng ở mốc 0.3.
