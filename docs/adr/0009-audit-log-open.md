# ADR-9. Việc còn mở: audit log

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: cần truy lại vì sao một comment được đăng.
- *Decision (tạm)*: ghi JSONL append-only ở shell, đã che secret, giống cách Pi ghi session. Không đưa vào core.
- *Consequences*: đo ở Tier 0 khi dựng adapter đầu tiên.
