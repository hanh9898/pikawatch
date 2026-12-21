# ADR-7. Gate là extension có sẵn, mặc định tắt; core có verb `status` (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: Pi đưa permission gate ra extension (R4). Gate sai sẽ chặn merge của cả đội.
- *Decision*: gate được đóng gói sẵn, bật bằng một dòng config, mặc định tắt. Core thêm verb `status`.
- *Evidence*: luật gate là pure function trên plan và resource. Sửa core nhỏ; số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Consequences*: gate là tính năng có sẵn, không phải bản sắc bắt buộc. Chất lượng gate được đo riêng ở milestone 0.3.
