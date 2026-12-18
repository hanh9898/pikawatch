# ADR-9. Việc còn mở: nhật ký kiểm toán

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: cần truy lại vì sao một comment được đăng.
- *Quyết định tạm*: ghi JSONL append-only ở lớp vỏ, đã che secret, giống cách Pi ghi session. Không vào lõi.
- *Hệ quả*: đo ở Tầng 0 khi dựng adapter đầu tiên.
