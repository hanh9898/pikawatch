# ADR-35. Thêm 9 tính năng của PR-Agent (số 11–20) (hanh chốt 21/12/2026)

*Bổ sung [ADR-32](0032-core-parity-with-pr-agent.md) và sửa một câu của nó. Áp dụng [ADR-31](0031-many-options-safe-defaults.md).*

- *Context*:
  - Sau 10 tính năng cốt lõi ([ADR-32](0032-core-parity-with-pr-agent.md)), chủ dự án yêu cầu tìm thêm 10 tính năng nữa.
  - Nguồn: `pr_agent/settings/configuration.toml` và `docs/docs/` của PR-Agent 0.51.0 (PyPI, đọc 21/12/2026):
    - Bộ lọc: `ignore_pr_title` (mặc định `^\[Auto\]`), `ignore_pr_source_branches`, `ignore_pr_target_branches`, `ignore_pr_labels`, `ignore_pr_authors`, `ignore_repositories`, `ignore_language_framework`, `ignore_bot_pr = true`.
    - Incremental review: `/review -i` chỉ review commit chưa review.
    - `[model_routing]` gửi PR nhỏ sang model rẻ hơn (tắt mặc định); `fallback_models`.
    - `response_language = "en-US"`.
    - Mục review: `require_security_review`, `require_tests_review`, `require_estimate_effort_to_review` bật; `require_can_be_split_review`, `require_todo_scan`, `require_failure_modes`, `require_priority_files` tắt.
    - `enable_risk_checks = true`: gắn cờ path nhạy cảm và kiểu thay đổi rủi ro, không gọi model.
    - `/generate_labels`, label effort và security (`publish_labels = false`).
    - `/update_changelog`, `/add_docs`.
    - Custom CA: `SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`, `GIT_SSL_CAINFO` (`usage-guide/custom_ca_and_self_signed_certificates.md`).
    - `[otel]` (console, OTLP, Prometheus) và `[push_outputs]` (stdout, file, webhook, Slack, Telegram, Teams), cả hai tắt mặc định.
  - ADR-32 ghi "labels làm bằng extension khi cần". Câu đó sai: closed verb list không có verb gắn label.
- *Decision*:
  - Chủ dự án chọn 9 tính năng. Không làm routing model và engine dự phòng.
  - Ở 0.1:
    - **Bộ lọc bỏ qua**: option `ignore.titles`, `ignore.sourceBranches`, `ignore.targetBranches`, `ignore.labels`, `ignore.authors`, `ignore.repos`, `ignore.paths`. `ignore.bots` mặc định `true`. Bộ lọc áp cho sự kiện tự động. Lệnh qua comment từ người được phép vẫn chạy. File khớp `ignore.paths` bị bỏ khỏi diff trước khi dispatch job.
    - **Incremental review**: option `review.scope: head | sinceLast`, mặc định `head`. `sinceLast` chỉ đưa vào job diff từ head đã review lần trước. Head đó đọc từ comment tóm tắt run trên forge. Nếu head cũ không còn là tổ tiên của head mới (rebase, force-push) thì quay về `head`.
    - **Ngôn ngữ**: option `language`, mặc định `en`. Áp cho prompt và chuỗi cố định.
    - **Mục review**: option `review.sections`, mặc định `[security, tests, effort]`. Mục khác: `split`, `todo`, `failureModes`, `priorityFiles`. Mỗi mục là một prompt file trong resource. Mục ra Finding thì qua evidence rule. Mục chỉ là nhận xét chung (effort, split, priorityFiles) thì vào comment tóm tắt run.
    - **Risk check**: extension `risk`, mặc định bật, không gọi model. Gắn cờ path nhạy cảm (`risk.sensitivePaths`) và kiểu thay đổi rủi ro (file CI, lockfile, migration, xóa test). Không có gì thì không thêm gì. Kết quả vào comment tóm tắt run và làm đầu vào cho gate.
    - **Custom CA**: option `tls.caFile` ở config của operator. Shell đặt `NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE` và `GIT_SSL_CAINFO` cho chính nó, forge adapter và sandbox của engine.
  - Ở 0.2:
    - **Labels**: verb `label` ([ADR-36](0036-label-verb.md)).
    - **Changelog và docs qua Steward**: option `steward.tasks`, mặc định `[fix]`. Thêm `changelog` (Patch thêm dòng vào `CHANGELOG.md`) và `docs` (Patch thêm docstring còn thiếu cho symbol public đã đổi). Patch qua lệnh verify như mọi Patch ([ADR-29](0029-verify-by-running-commands.md)).
    - **Observability và thông báo**: option `otel.exporter: none | console | otlp | prometheus`, mặc định `none`. Span dựng từ log có sẵn; không gắn URL MR trừ khi bật `otel.includeMrUrl`. Option `notify.channels` (Slack, Teams, webhook, file), mặc định rỗng. Cả hai chỉ đặt được ở config của operator, vì chúng gửi dữ liệu ra ngoài forge.
- *Evidence*: config và docs PR-Agent ở trên.
- *Consequences*:
  - Bảng ngang PR-Agent trong `macro.md` có 20 dòng, trong đó 19 dòng Pikawatch làm.
  - Số option tăng, đúng với [ADR-31](0031-many-options-safe-defaults.md). Mỗi option có giá trị mặc định và ca test cho giá trị đó.
  - `sinceLast` rẻ hơn nhưng có thể bỏ sót lỗi do tương tác giữa commit cũ và mới. Vì vậy mặc định là `head`.
