# ADR-3. Không chạy kiểu "tin người dùng"

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: Pi mặc định tin người dùng ("YOLO by default", R3'). Ở đây input đến từ MR author, người không được tin (R7).
- *Decision*: luật chỉ nạp từ default branch. Engine luôn chạy trong sandbox không có token. Không thêm kiểm soát trong process, đúng như R3 và R3''.
- *Evidence*: chạy cùng user thì malicious engine ghi thẳng được lên forge; trong sandbox thì không. MR sửa `AGENTS.md` không đổi được luật. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Consequences*: operator phải tự dựng sandbox. Sản phẩm release kèm sandbox profile mẫu.
