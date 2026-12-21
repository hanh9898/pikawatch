# ADR-2. Forge là source of truth, file chỉ là cache

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: Pi để trạng thái ra file (R5).
- *Decision*: đọc lại comment của bot từ forge trước khi đăng. File chỉ để tăng tốc.
- *Evidence*: chỉ dùng file thì sau crash bot đăng duplicate; đọc lại từ forge thì không. Chi phí sửa core nhỏ. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Bổ sung 18/12/2026*: đọc lại **mọi** comment bot đã đăng (`ownComments`), không chỉ comment còn mở. Lý do: máy chạy CI không giữ cache, nên comment người dùng đã đóng sẽ bị đăng lại ở lần push sau. Đọc mọi comment thay vì chỉ comment còn mở tốn 0 dòng sửa core ròng (đổi tên một method). Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Consequences*: mỗi run thêm một lần đọc forge. Cần marker ẩn ([ADR-4](0004-hidden-marker.md)). Finding đã bị đóng sẽ không được đăng lại trên cùng MR, kể cả khi core đóng nó vì stale. Chấp nhận điều này.
