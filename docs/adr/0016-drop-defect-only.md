# ADR-16. Bỏ extension `defect-only` (hanh chốt 21/12/2026)

*Thay một phần [ADR-8](0008-injection-content-out-of-scope.md): bỏ `defect-only` khỏi "Lớp 2" của tài khoản bot. Phần còn lại của ADR-8 giữ nguyên.*

- *Context*:
  - ADR-8 dùng `defect-only` làm lớp chống injection cho tài khoản bot. `defect-only` là một danh sách cụm từ khen hoặc approve.
  - Danh sách từ khóa không chặn được injection: đổi câu chữ một chút là lọt. Pi gọi kiểu kiểm soát nội dung này là "security theater" (R3').
- *Decision*: bỏ `defect-only`. Nội dung comment do engine và luật repo lo.
- *Evidence*: số đo prototype ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.B: 2 comment "LGTM" lọt qua cả core lẫn hook.
- *Consequences*:
  - Lớp an toàn còn lại: core không có verb approve hay merge; tài khoản cá nhân mặc định draft; gate không xanh chỉ vì LLM im lặng.
  - Tài khoản bot có thể đăng comment khen do injection. Milestone 0.1 đo và công bố tỉ lệ này, không hứa bằng 0.
