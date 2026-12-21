# ADR-1. Core giữ trạng thái MR (reconciler)

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: Pi là harness, core chỉ giữ agent loop (R1). Sản phẩm này là orchestrator cho MR nên phải có trạng thái.
- *Decision*: giữ reconciler theo head trong core, gọn nhất có thể.
- *Evidence*: bỏ reconciler thì duplicate event làm bot đăng lại. Property test phủ chuỗi duplicate event, late event và crash. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Consequences*: core có trạng thái, nhưng dựng lại được từ forge.
