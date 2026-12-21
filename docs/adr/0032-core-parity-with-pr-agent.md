# ADR-32. Ngang PR-Agent ở 10 tính năng cốt lõi; MR lớn được review một phần; đọc issue liên kết (hanh chốt 21/12/2026)

*Bổ sung [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md). Không thay ADR nào.*

- *Context*:
  - Chủ dự án chốt: Pikawatch phải giữ 10 tính năng cốt lõi nhất của PR-Agent, và có thêm tính năng riêng.
  - Danh sách tính năng của PR-Agent 0.51.0 lấy từ `docs/docs/overview/supported_platforms.md` và `configuration.toml` (PyPI, đọc 21/12/2026).
  - PR-Agent xử lý MR lớn bằng cách cắt diff cho vừa context (`large_patch_policy = "clip"`) và báo file bị bỏ. Pikawatch đang bỏ qua cả MR khi vượt `maxDiffLines`.
  - PR-Agent đọc issue liên kết với PR ("Fetching ticket context"): issue gốc trên GitHub và GitLab, Jira, Asana và Linear trên Bitbucket và Gitea.
- *Decision*:
  - 10 tính năng cốt lõi phải có ở 0.1:
    1. Review có Finding inline.
    2. Suggestion bấm apply được (Steward).
    3. Describe: tóm tắt MR ([ADR-33](0033-description-verb.md)).
    4. Ask: hỏi đáp về MR và trên dòng code ([ADR-34](0034-comment-commands.md)).
    5. Gọi lệnh qua comment ([ADR-34](0034-comment-commands.md)).
    6. Không spam qua các lần push: marker, dedupe, stale.
    7. Luật, `AGENTS.md`, skill và config engine lấy từ default branch.
    8. MR lớn được review một phần, có báo phần bỏ.
    9. Đọc issue liên kết.
    10. Status check do deterministic check quyết định (gate).
  - Ngoài danh sách: labels, changelog, add_docs, similar_issue. Làm bằng extension khi cần. Auto-approval không làm, vì core không có verb approve.
  - MR lớn: job nhận danh sách file và diff từng file. Coding agent tự đọc phần cần. `maxDiffLines` chỉ để chặn chi phí. Option `largeMr: partial | skip`, mặc định `partial`. Với `partial`, shell đưa diff theo thứ tự tới threshold, và comment tóm tắt run ghi rõ file nào chưa review.
  - Issue liên kết: forge reader có thêm `linkedIssues`: các issue mà MR đóng hoặc liên kết, theo API của GitLab và GitHub. Nội dung issue vào job như diff, tức là đầu vào không được tin. Jira và Linear làm bằng extension, vì cần credential và mạng riêng.
- *Evidence*: tài liệu và config của PR-Agent ở trên.
- *Consequences*:
  - Bề mặt của 0.1 lớn hơn. Mỗi tính năng là extension hoặc phép đọc forge, trừ verb `description` ([ADR-33](0033-description-verb.md)).
  - Benchmark của 0.1 so từng tính năng trong 10 mục với PR-Agent.
  - Issue do ai cũng viết được, nên prompt injection qua issue cùng loại với qua diff ([ADR-8](0008-injection-content-out-of-scope.md)).
