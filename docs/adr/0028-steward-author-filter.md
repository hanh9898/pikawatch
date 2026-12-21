# ADR-28. Steward chỉ chạy trên MR của tác giả có quyền push; Patch nằm ngoài evidence rule (hanh chốt 21/12/2026)

*Bổ sung [ADR-11](0011-steward-in-0-1.md) và [ADR-21](0021-no-push-verb.md). Không thay ADR nào.*

- *Context*:
  - Core không đọc nội dung Patch ([ADR-21](0021-no-push-verb.md)). Evidence rule chỉ áp cho Finding ([ADR-23](0023-evidence-rule-scope.md)). Vì vậy invariant "không đăng thiếu bằng chứng" không phủ Patch.
  - Một diff có prompt injection có thể khiến Steward đề xuất sửa file CI hay script build. Sau ADR-21, config của Steward chỉ còn `steward.scope`.
  - Claude Ship, tra ngày 21/12/2026:
    - "PR Steward skips drafts, pull requests from forks, and pull requests opened by someone without write access to the repository." ([PR Steward](https://code.claude.com/docs/en/pr-steward)).
    - Khâu approve cuối giao cho branch protection: bắt buộc một lượt approve, và không cho App vượt luật ([PR Steward setup](https://code.claude.com/docs/en/pr-steward-setup)).
    - Tài liệu không có danh sách path cấm.
  - Patch là sửa theo dòng, nên không cập nhật được một nhánh đang tụt sau nhánh đích.
- *Decision*:
  - Tài liệu nói thẳng: Patch không qua evidence rule.
  - Steward chỉ chạy trên MR mà tác giả có quyền push vào repo, và bỏ qua MR từ fork. Quyền của tác giả đọc từ forge. Áp cho cả bốn run mode.
  - Người bấm apply một suggestion là người approve cuối. Đội muốn chặn thêm thì dùng branch protection của forge.
  - Core không thêm luật về path.
  - Cập nhật nhánh tụt sau chỉ làm ở mức operator: Steward cập nhật nhánh trong worktree, operator tự push.
- *Evidence*: tài liệu Claude Ship ở trên.
- *Consequences*:
  - Forge reader có thêm phép đọc quyền push của MR author.
  - MR từ fork và MR của người không có quyền push vẫn được review như thường, chỉ không nhận Patch.
  - Tier 0 có ca: Steward không chạy trên MR từ fork, hay trên MR của tác giả không có quyền push.
  - Số đo của 0.2 chỉ tính loại việc giao được bằng Patch.
