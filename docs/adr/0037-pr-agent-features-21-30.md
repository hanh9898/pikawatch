# ADR-37. Thêm 10 tính năng của PR-Agent (số 21–30) (hanh chốt 21/12/2026)

*Bổ sung [ADR-32](0032-core-parity-with-pr-agent.md) và [ADR-35](0035-next-ten-pr-agent-features.md). Áp dụng [ADR-31](0031-many-options-safe-defaults.md).*

- *Context*:
  - Chủ dự án yêu cầu tìm thêm 10 tính năng nữa. Chủ dự án chọn cả 10.
  - Nguồn: `pr_agent/settings/configuration.toml` và `docs/docs/` của PR-Agent 0.51.0 (PyPI, đọc 21/12/2026):
    - `show_previous_findings_summary = true`: mục "Since the last review" với finding đã sửa, quay lại, còn mở và mới.
    - `require_ticket_analysis_review = true`: kiểm PR theo ticket liên kết.
    - `[artifacts]` và `require_artifact_findings`: đưa artifact CI vào prompt; quote được kiểm với artifact.
    - Plain-diff mode: review một unified diff không cần token hay PR URL, hợp với pre-push hook (`usage-guide/plain_diff_mode.md`).
    - `handle_pr_actions = ['opened', 'reopened', 'ready_for_review']`, `feedback_on_draft_pr = false`, `push_trigger_ignore_merge_commits = true`, `push_trigger_ignore_bot_commits = true`.
    - `publish_output_progress = true`, `publish_review_failure_comment = true`, `publish_error_details = false`.
    - `global_settings_repo`: repo `pr-agent-settings` của org, group hoặc subgroup GitLab (`usage-guide/configuration_options.md`).
    - `enable_per_directory_settings = false`: `.pr_agent.toml` theo thư mục cho monorepo.
    - `/config`, `/help`.
    - `gitlab.expand_submodule_diffs = false`, `repo_context_sibling_repos = []` (chỉ đặt ở host).
- *Decision*:
  - Ở 0.1:
    - **Tóm tắt từ lần trước**: comment tóm tắt run có mục đã sửa, quay lại, còn mở, mới. Dựng từ marker và comment đã đăng, không gọi model. Option `summary.sinceLast`, mặc định `true`.
    - **Kiểm theo issue**: thêm mục `ticket` vào `review.sections` và vào giá trị mặc định. Mục chỉ chạy khi MR có issue liên kết. Kết quả là nhận xét chung trong comment tóm tắt run, vì yêu cầu bị thiếu không quote được từ diff ([ADR-23](0023-evidence-rule-scope.md)).
    - **Review đọc log CI**: job review nhận `ciLog` và artifact CI (`ci.artifacts`, danh sách path) do shell đọc từ forge, nếu pipeline trên head đã xong. Option `review.waitForCi`, mặc định `false`. Evidence rule nhận thêm nguồn: quote có trong log hoặc artifact mà shell giữ, như output lệnh verify ([ADR-29](0029-verify-by-running-commands.md)).
    - **Review trước khi push**: `pikawatch review --diff <file|->` và `pikawatch review --worktree`. Không cần forge token, in ra terminal, không đăng gì. Luật đọc từ ref default branch trên máy (ví dụ `origin/HEAD`). Đây là trust level operator. Có mẫu pre-push hook trong `dist/`.
    - **Chọn sự kiện kích hoạt**: option `triggers.events: [opened, reopened, readyForReview, push]`, mặc định cả bốn. `triggers.drafts` mặc định `false`. `triggers.skipBaseMerge` và `triggers.skipBotCommits` mặc định `true`. Lệnh qua comment vẫn chạy trên MR draft.
    - **Báo tiến độ và lỗi**: dùng verb có sẵn. `report.progress`, mặc định `true`, set status `pending` với context riêng `pikawatch/run` khi forge có capability `status`. `report.failure: comment | none`, mặc định `comment`: lý do lấy từ danh sách cố định (timeout, engine lỗi, forge giới hạn, MR quá lớn), không gọi model. `report.errorDetails`, mặc định `false` và chỉ đặt ở config của operator, thêm thông báo lỗi đã che secret.
    - **Lệnh `config` và `help`**: qua comment và CLI. `config` in config đang có hiệu lực, kèm nguồn của từng key (operator, tổ chức, repo, thư mục). Giá trị của key ở config operator không hiện, chỉ hiện tên. `help` liệt kê lệnh và option.
  - Ở 0.3 (Composable Team Governance):
    - **Repo settings của tổ chức**: option `orgSettingsRepo` ở config operator, mặc định rỗng. Forge reader đọc config và `AGENTS.md` của repo đó từ default branch. Thứ tự gộp: operator → tổ chức → repo → thư mục. Repo settings của tổ chức không đặt được option nới ranh giới.
    - **Config theo thư mục**: file `.pikawatch/settings.json` trong thư mục con ghi đè option cho file trong thư mục đó. Đọc từ default branch. Option nới ranh giới không đặt được ở đây.
    - **Submodule và repo anh em**: `context.submodules`, mặc định `false`. `context.repos`, allowlist ở config operator, mặc định rỗng. Shell clone bằng token của nó vào sandbox, chỉ đọc. Engine vẫn không giữ token. Diff đổi con trỏ submodule được mở rộng thành diff giữa hai commit của submodule.
- *Evidence*: config và docs PR-Agent ở trên.
- *Consequences*:
  - Bảng ngang PR-Agent trong `macro.md` có 30 dòng, trong đó 29 dòng Pikawatch làm.
  - Evidence rule có bốn nguồn: diff, file ở head, output lệnh verify, log và artifact CI.
  - Mặc định bỏ MR draft và push chỉ merge base nên ít run hơn. Ai muốn review draft thì bật `triggers.drafts`.
  - Tier 0 có ca:
    - Repo settings của tổ chức hoặc config thư mục đặt option nới ranh giới thì bị bỏ, shell báo một dòng.
    - `config` không in giá trị key của config operator.
    - Quote từ log CI mà shell không giữ thì không được đăng.
