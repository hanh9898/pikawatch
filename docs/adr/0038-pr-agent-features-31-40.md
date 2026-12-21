# ADR-38. Thêm 9 tính năng của PR-Agent (số 31–40); webhook phải xác thực event (hanh chốt 21/12/2026)

*Bổ sung [ADR-30](0030-engine-session-in-log.md), [ADR-32](0032-core-parity-with-pr-agent.md) và [ADR-34](0034-comment-commands.md). Áp dụng [ADR-31](0031-many-options-safe-defaults.md).*

- *Context*:
  - Chủ dự án yêu cầu tìm thêm 10 tính năng nữa. Chủ dự án chọn 9; không chọn thêm forge (Azure DevOps, Gerrit, CodeCommit).
  - Nguồn: `pr_agent/settings/configuration.toml`, `pr_agent/servers/` và `pr_agent/secret_providers/` của PR-Agent 0.51.0 (PyPI, đọc 21/12/2026):
    - `enable_pr_diagram = true` (mermaid), walkthrough theo file, `enable_semantic_files_types = true`.
    - `/ask`: `use_conversation_history = true`.
    - `auto_resolve_fixed_inline_threads = false`: resolve thread của bot khi chính dòng bị gắn cờ bị sửa, dựa vào nội dung.
    - `per_commit_review = false`.
    - `max_commits_tokens = 500`: commit message vào prompt.
    - Webhook GitLab so `X-Gitlab-Token` bằng `hmac.compare_digest` (`gitlab_webhook.py`). Gitea và Bitbucket Server kiểm chữ ký. Server dùng chung giới hạn kích thước body (`request_body_limit.py`).
    - Secret provider: AWS Secrets Manager, Google Cloud Storage.
    - `reasoning_effort = "medium"`, `ai_timeout = 120`, `num_retries = 4` có tôn trọng `Retry-After`.
    - `extra_instructions` trong section của mỗi lệnh.
  - Docs của Pikawatch chưa nói webhook xác thực event thế nào. Ai biết URL cũng gửi được event giả.
- *Decision*:
  - Ở 0.1:
    - **Bảo vệ webhook**: `webhook` từ chối request không qua xác thực: GitLab so `X-Gitlab-Token` theo thời gian hằng; GitHub kiểm HMAC SHA-256 ở `X-Hub-Signature-256`. Thiếu secret thì `webhook` không khởi động. Đây là ranh giới an toàn, không phải option. Kích thước body có giới hạn (`webhook.maxBodyBytes`). Event chỉ dùng để biết MR nào cần xem; trạng thái MR vẫn đọc lại từ forge.
    - **Ask nhớ hội thoại**: option `ask.history: session | text | none`, mặc định `session`. Câu hỏi tiếp theo trong cùng thread mở lại session engine của câu trước ([ADR-30](0030-engine-session-in-log.md)). Không có session thì quay về `text`: đưa các câu hỏi đáp trước trong thread vào job. Ở `ci` không giữ được file nên luôn là `text`. Ở `webhook`, `session` cần bật giữ session của ADR-30.
    - **Resolve khi dòng bị sửa**: option `stale.mode: rerun | lineChanged | both`, mặc định `rerun` (như hiện tại). `lineChanged` resolve thread của bot khi chính dòng đó bị sửa, không gọi model. Dòng bị sửa chưa chắc là lỗi đã hết, nên không đặt làm mặc định.
    - **Describe có sơ đồ**: option `describe.diagram` (mermaid) và `describe.walkthrough` (bảng file theo loại thay đổi), mặc định `true` khi `describe` bật.
    - **Commit message trong job**: `Job.commits` gồm sha và message, giới hạn độ dài bằng option `review.commitMessages`. Đây là đầu vào không được tin, như diff.
    - **Chỉnh engine**: option `engine.thinking`, `engine.timeout`, `engine.retries`, `engine.args`. Adapter truyền xuống cờ tương ứng của engine. Lỗi model (429, 5xx) dùng cơ chế retry của engine nếu có; nếu không, shell chạy lại job và chờ theo `Retry-After` khi engine báo. Forge lỗi thì vẫn không retry.
    - **Hướng dẫn riêng từng lệnh**: option `review.instructions` và `commands.<lệnh>.instructions`, vài dòng thêm vào prompt của lệnh đó. Đọc từ default branch. Log ghi nguyên prompt cuối cùng.
  - Ở 0.2: **review từng commit**, giá trị `perCommit` của `review.scope`. Mỗi commit một review với diff và message riêng.
  - Ở 0.3: **secret provider**, option `secrets.provider: file | env | vault | aws | gcp`, mặc định `file` (`auth.json` như Pi). Chỉ đặt ở config của operator.
- *Evidence*: config và code PR-Agent ở trên.
- *Consequences*:
  - Bảng ngang PR-Agent trong `macro.md` có 40 dòng, trong đó 38 dòng Pikawatch làm.
  - Câu "không tự viết retry" trong `micro.md` chỉ còn đúng với forge.
  - Tier 0 có ca:
    - `webhook` từ chối event sai token hoặc sai chữ ký.
    - Event giả mang head khác head trên forge không đổi gì: reconciler đọc head từ forge.
    - `lineChanged` không resolve thread của người khác.
