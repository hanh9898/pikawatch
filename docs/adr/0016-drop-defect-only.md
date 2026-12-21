# ADR-16. Bỏ extension `defect-only` (hanh chốt 21/12/2026)

*Thay một phần [ADR-8](0008-injection-content-out-of-scope.md): bỏ `defect-only` khỏi "Lớp 2" của tài khoản bot. Phần còn lại của ADR-8 giữ nguyên.*

- *Bối cảnh*:
  - ADR-8 dùng `defect-only`, một danh sách cụm từ khen hoặc duyệt, làm lớp chống injection cho tài khoản bot.
  - Danh sách từ khóa không chặn được injection: câu chữ đổi một chút là lọt. Pi gọi kiểm soát nội dung kiểu này là "security theater" (R3').
- *Quyết định*: bỏ `defect-only`. Nội dung comment do engine và luật repo lo.
- *Bằng chứng*: số đo prototype ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.B: 2 comment "LGTM" lọt qua cả lõi lẫn hook.
- *Hệ quả*:
  - Lớp an toàn còn lại: lõi không có động từ approve hay merge; tài khoản cá nhân mặc định nháp; gate không xanh chỉ vì LLM im lặng.
  - Tài khoản bot có thể đăng comment khen do injection. Mốc 0.1 đo và công bố tỉ lệ này, không hứa bằng 0.
