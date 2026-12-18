# ADR-1. Lõi giữ trạng thái MR (reconciler)

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: Pi là harness, lõi chỉ giữ vòng lặp (R1). Sản phẩm này là bộ điều phối MR nên phải có trạng thái.
- *Quyết định*: giữ reconciler theo head trong lõi, gọn nhất có thể.
- *Bằng chứng*: bỏ reconciler thì sự kiện lặp đăng lại. Property test phủ chuỗi sự kiện lặp, đến muộn và crash; số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Hệ quả*: lõi có trạng thái, nhưng tái tạo được từ forge.
