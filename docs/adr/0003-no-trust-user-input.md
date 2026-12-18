# ADR-3. Không chạy kiểu "tin người dùng"

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: Pi mặc định tin người dùng ("YOLO by default", R3'). Ở đây đầu vào đến từ tác giả MR không được tin (R7).
- *Quyết định*: luật chỉ nạp từ nhánh mặc định; engine luôn chạy trong hộp ngoài không có token. Không thêm kiểm soát trong tiến trình, đúng như R3 và R3''.
- *Bằng chứng*: cùng user, engine xấu ghi thẳng được lên forge; trong sandbox thì không. MR sửa `AGENTS.md` không đổi được luật. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Hệ quả*: người vận hành phải dựng hộp; sản phẩm phát hành hồ sơ hộp mẫu.
