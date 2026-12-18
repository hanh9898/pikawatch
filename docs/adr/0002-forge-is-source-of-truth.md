# ADR-2. Forge là nguồn sự thật, tệp chỉ là cache

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: Pi để trạng thái ra tệp (R5).
- *Quyết định*: đọc lại comment của bot từ forge trước khi đăng; tệp chỉ để tăng tốc.
- *Bằng chứng*: chỉ dùng tệp thì crash đăng trùng; đọc lại từ forge thì không. Chi phí sửa lõi nhỏ; số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Bổ sung 18/12/2026*: đọc lại **mọi** comment bot đã đăng (`ownComments`), không chỉ comment còn mở. Lý do: máy chạy CI không giữ cache, nên comment người dùng đã đóng sẽ bị đăng lại ở push sau. Đọc mọi comment thay vì chỉ comment còn mở sửa lõi 0 dòng ròng (đổi tên một phương thức); số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Hệ quả*: thêm một lượt đọc forge mỗi lần chạy; cần marker ẩn ([ADR-4](0004-hidden-marker.md)). Finding đã bị đóng, kể cả do lõi đóng vì lỗi thời, sẽ không được đăng lại trên cùng MR; chấp nhận.
