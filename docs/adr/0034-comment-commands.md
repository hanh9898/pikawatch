# ADR-34. Lệnh qua comment (`review`, `ask`, `describe`); ai được gọi do config quyết định (hanh chốt 21/12/2026)

*Bổ sung [ADR-15](0015-two-trust-levels.md). Áp dụng [ADR-31](0031-many-options-safe-defaults.md).*

- *Context*:
  - PR-Agent nhận lệnh qua comment: `/review`, `/ask`, `/describe`, và `/ask` trên một dòng code.
  - Ai được gọi lệnh trên PR-Agent do identity provider quyết định. Bản mặc định trả `ELIGIBLE` cho mọi người (`pr_agent/identity_providers/default_identity_provider.py`).
  - Trigger của Pikawatch hiện chỉ theo push.
  - GitLab CI không có nguồn pipeline nào kích hoạt bằng comment. Danh sách `CI_PIPELINE_SOURCE` không có giá trị nào cho comment (`doc/ci/jobs/job_rules.md`, nhánh `master` của GitLab, đọc 21/12/2026). GitHub Actions có event `issue_comment`.
- *Decision*:
  - Port `Trigger` nhận thêm sự kiện lệnh từ comment. Tiền tố lệnh là option, mặc định `/pikawatch`.
  - Lệnh: `review` (chạy lại trên head), `ask <câu hỏi>` (trên MR hoặc trên một dòng code), `describe`.
  - Câu trả lời của `ask` đăng bằng verb `comment`, trả lời trong thread của câu hỏi. Câu trả lời không phải Finding. Evidence rule không áp cho nó.
  - Ai được gọi lệnh là option `commands.callers`:
    - `operator`: chỉ comment của operator.
    - `push`: người có quyền push vào repo. Đây là mặc định.
    - `anyone`: ai comment được cũng gọi được, giống PR-Agent mặc định.
    - Một danh sách username cụ thể.
  - `anyone` nới ranh giới an toàn, nên chỉ đặt được ở config của operator ([ADR-31](0031-many-options-safe-defaults.md)).
  - Run mode:
    - `watch` đọc comment mới trên các MR được giao.
    - `webhook` nhận event comment của forge.
    - `ci` chỉ có trên GitHub, qua `issue_comment`.
    - `local` không cần lệnh qua comment, vì operator gọi CLI trực tiếp.
- *Evidence*: code PR-Agent và tài liệu GitLab ở trên.
- *Consequences*:
  - Forge reader có thêm phép đọc quyền push của người comment.
  - Câu hỏi trong comment là đầu vào không được tin, cùng loại với diff ([ADR-8](0008-injection-content-out-of-scope.md)).
  - Với `anyone`, người ngoài dùng được token model của operator. Cap số lệnh mỗi MR là option, mặc định bật.
  - Tier 0 có ca: comment của người không nằm trong `commands.callers` không kích hoạt gì.
