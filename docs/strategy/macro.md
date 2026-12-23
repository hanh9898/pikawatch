# Product Strategy & Product Doctrine (Tầng Macro, bản theo tinh thần Pi)

> **Tài liệu thiết kế.** Repo này giữ chiến lược, ADR và plan. Code nằm ở [hanh9898/pikawatch-runtime](https://github.com/hanh9898/pikawatch-runtime). Prototype 0.0.1 đã bị xóa khỏi working tree ngày 18/12/2026 và còn trong git history ở commit `f7b9289`. Các milestone 0.1, 0.2, 0.3 là đích, không phải trạng thái hiện tại.

Tài liệu ghi đích đến và luật theo tinh thần Pi, không ghi trạng thái hiện tại. Quyết định đã chốt ở [adr/](../adr/README.md). Lịch sử thay đổi ở [CHANGELOG](../../CHANGELOG.md).

- **Sản phẩm là một orchestrator MR tự host. Agent là engine thay được.** Sản phẩm không tự viết agent loop.
- **Core gồm 5 trách nhiệm cố định**:
  1. **C1.** Reconciler theo head, kèm marker trong mỗi comment.
  2. **C2.** Forge writer: mọi lệnh ghi đi qua một chỗ, với closed verb list (`comment`, `resolve`, `status`, `description`, `label`; thêm `push`, `approve`, `merge` chỉ khi bật autonomy, [ADR-43](../adr/0043-autonomy-mode.md)).
  3. **C3.** Rule loader, chỉ nạp từ default branch.
  4. **C4.** Evidence rule: "không có bằng chứng thì không đăng".
  5. **C5.** Finding contract.
- **Core test**: xóa hết extension có sẵn mà core vẫn giữ 3 invariant ([ADR-22](../adr/0022-core-test-and-marker.md)):
  - không đăng thiếu bằng chứng;
  - không đăng sai head;
  - duplicate event hay late event không ghi thêm.

  Invariant về bằng chứng áp cho Finding. Patch của Steward nằm ngoài ([ADR-28](../adr/0028-steward-author-filter.md)). Số dòng là hệ quả, không phải mục tiêu.
- **An toàn nằm ở sandbox**: engine chạy dưới user, container hoặc sandbox riêng. Engine không có token và không gọi mạng tới forge.
- **Mọi thứ khác là extension**, gồm Verify, dedupe, cap, identity, Steward, gate và circuit breaker. Extension có sẵn trong package và thay được (R6). Extension là code được tin ([ADR-20](../adr/0020-extensions-are-trusted-code.md)). Mỗi extension có nhiều option trong config, mặc định an toàn. Muốn khác hẳn thì thay cả extension ([ADR-31](../adr/0031-many-options-safe-defaults.md)).
- **Prompt injection ở mức nội dung nằm ngoài security boundary, giống Pi** ([ADR-8](../adr/0008-injection-content-out-of-scope.md)). Sản phẩm giới hạn thiệt hại thay vì hứa chặn:
  - sandbox;
  - core không có verb approve;
  - draft mode mặc định cho tài khoản cá nhân;
  - gate không xanh chỉ vì LLM im lặng.
- **Quy ước của tài liệu này**:
  - Thân bài dùng lời đơn giản. Thuật ngữ chuyên ngành giải thích ở [glossary](glossary.md).
  - Tên công cụ Pikawatch dùng và phiên bản chỉ ghi ở **Mục 4**. Mục 1 chỉ nêu tên các phương án thay thế, và lấy Pi làm chuẩn so sánh.
  - Mỗi nguyên lý có một mã cố định: `C` (core), `P` (Guiding Policy), `D` (Doctrine), `T` (Tenets), `N` (Non-Goals), `I` (bất biến kiểm được). ADR, spec và PR trích mã khi viện dẫn. Đổi nội dung một mục có mã thì phải có ADR mới ([adr/](../adr/README.md#khi-nào-cần-adr)).
  - Tài liệu này ghi nguyên lý. Các trường của contract chỉ ghi ở [micro.md](micro.md#contract). Package và deletion test ở [reference/architecture.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md). Quyết định ở [adr/](../adr/README.md).
  - Số đo của prototype để ở [`pi-audit-report.md`](pi-audit-report.md).

---

## 1. Product Positioning, Where-to-Play và How-to-Win

### Product Positioning (5 thành phần theo April Dunford)

1. **Competitive Alternatives (phương án thay thế thực tế nếu sản phẩm này không tồn tại)**
   - Review tay, linter trong CI, cộng vài script gọi LLM hoặc gọi coding agent qua webhook hoặc cron.
   - **CodeRabbit**: SaaS tính phí theo lượt. Bản tự host chỉ có ở gói Enterprise.
   - **Claude Ship**: bản cloud trên GitHub của Anthropic, hoặc lệnh `/ship`, `/steward` chạy trong session cá nhân.
   - **Công cụ sẵn của forge**: GitLab Duo, GitHub Copilot Code Review.
   - **PR-Agent**: open source, tự host được, nay do cộng đồng giữ (trước là của Qodo). Đây là phương án gần nhất. So sánh ở bảng Can't/Won't.
   - **Action của các hãng engine**: Claude Code Action, Codex trên GitHub.
     - Chạy trong CI nên cần secret hoặc cài app.
     - Trên GitLab, thêm biến CI/CD cần quyền `Maintainer` ([GitLab Docs](https://docs.gitlab.com/user/permissions/), tra 21/12/2026). Người dùng đầu tiên gặp rào này khi thử (21/12/2026).
     - Pikawatch cũng gặp rào này ở `ci` và `webhook`. Khác biệt chỉ ở `local` và `watch`.

2. **Unique Attributes (thuộc tính khác biệt thật sự)**

   Pikawatch lấy đúng các lợi thế Pi có so với các harness khác, rồi áp vào review bot. Nguồn của Pi: [README](https://github.com/earendil-works/pi), [How Pi Works](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/how-pi-works.md) (nhánh `main`, đọc 21/12/2026) và [bài blog của tác giả](https://mariozechner.at/posts/2025-11-30-pi-coding-agent/). Mỗi mục ghi điểm tương ứng của Pi, rồi so sánh với PR-Agent và Claude Code Action (tra 21/12/2026). Mục nào chưa tra ghi "chưa so sánh". Mục nào ngang ghi "ngang".

   Ba khác biệt đã kiểm tra so với các phương án thay thế:
   1. **Mọi coding agent, trên cả GitLab và GitHub.** PR-Agent gọi model qua LiteLLM, không chạy coding agent (README). Claude Code Action chỉ chạy Claude Code, và chỉ cho GitHub (README). Coding agent cho Pikawatch bốn thứ PR-Agent 0.51.0 không có:
      - **Đọc ngoài diff.** Agent tự tìm caller và test trong repo. Context mặc định của PR-Agent là hunk, nới thêm tối đa 10 dòng phía trước để tới hàm bao quanh (`max_extra_lines_before_dynamic_context`), cộng `AGENTS.md` tối đa 500 dòng (`repo_context_max_lines`). Lợi thế này chưa đo; eval set của 0.1 có nhóm ca riêng cho nó.
      - **Verify bằng lệnh chạy thật.** Shell chạy test và linter của repo trong sandbox. Finding được quote output đó làm bằng chứng. Patch làm đỏ lệnh đang xanh thì bị bỏ ([ADR-29](../adr/0029-verify-by-running-commands.md)). PR-Agent không chạy code của repo, chỉ đọc artifact CI có sẵn.
      - **Skill đầy đủ của đội.** Engine chạy script của skill và đọc tài liệu kèm skill khi cần. PR-Agent dán `SKILL.md` vào prompt, mặc định tối đa 8.000 token (`max_skills_tokens`). Code của nó tự ghi rằng không chạy được `scripts/` vì không có tool loop (`pr_agent/algo/skills_loader.py`).
      - **Mở lại session.** Log ghi session của engine. Operator mở lại để hỏi vì sao có một Finding ([ADR-30](../adr/0030-engine-session-in-log.md)). `/ask` của PR-Agent là một lần gọi model.
   2. **Chạy với quyền `Developer`, không secret CI và không app**, ở `local` và `watch`. Action của các hãng engine cần secret hoặc app. PR-Agent cũng có CLI chạy cục bộ, nên điểm này ngang PR-Agent.
   3. **Identity trong tay người dùng.** PR-Agent ngang (`bot_display_name`, `custom_comment_footer`). PR Steward của Claude Ship push commit với tác giả `Claude <noreply@anthropic.com>` ([tài liệu](https://code.claude.com/docs/en/pr-steward-pull-requests)).

   So với PR-Agent, khác biệt đã kiểm tra là điểm 1 và bốn thứ đi kèm nó. Replay chuỗi sự kiện MR cũng khác cả PR-Agent lẫn Claude Code Action, theo những gì tìm được trong code của họ (mục "Trạng thái là dữ liệu thuần" bên dưới).

   Code của đối thủ đọc ngày 21/12/2026:
   - PR-Agent 0.51.0 từ PyPI (package trỏ về `github.com/the-pr-agent/pr-agent`).
   - Claude Code Action nhánh `main`, các file `action.yml`, `package.json`, `bun.lock`, `src/create-prompt/index.ts`, `docs/security.md`.

   - **Core tối giản.**
     - Pi: có mặc định mạnh nhưng bỏ sub-agent và plan mode.
     - Pikawatch: core 5 trách nhiệm, không multi-agent, không plan ẩn. Mọi tính năng khác là extension thay được.
     - So sánh: PR-Agent không có agent loop hay sub-agent. Mỗi lệnh là một lần gọi model. Mọi tính năng nằm chung một package `pr_agent/`: 143 file Python, khoảng 51.500 dòng (bỏ dòng trống và dòng bắt đầu bằng `#`, vẫn tính docstring). Claude Code Action chạy Claude Code và nhận định nghĩa sub-agent qua `--agents` (`docs/security.md`). Khác về thiết kế. Phía Pikawatch chưa có code nên chưa đo.
   - **Biến nó thành của bạn.**
     - Pi: cho thêm extension, skill, prompt template, đóng gói qua npm hoặc git, và nhờ chính Pi viết thứ bạn cần.
     - Pikawatch: extension, luật và prompt là package do operator cài và pin ([ADR-20](../adr/0020-extensions-are-trusted-code.md)). Mỗi extension có sẵn có nhiều option, mặc định an toàn ([ADR-31](../adr/0031-many-options-safe-defaults.md)), và kèm example để coding agent của bạn sửa.
     - So sánh: PR-Agent cho chỉnh bằng file config theo repo và theo thư mục (`configuration.toml`). Claude Code Action nhận `settings`, plugin và `claude_args` (`docs/security.md`). Ngang ở config.
     - Skill: khác PR-Agent, như điểm 1 ở trên. Skill lấy từ default branch ([ADR-27](../adr/0027-engine-config-from-default-branch.md)).
   - **Tự do engine và credential.**
     - Pi: dùng được subscription, API key, model cục bộ hay endpoint tương thích.
     - Pikawatch: engine là coding agent bạn đã có, chạy trong worktree. Pikawatch bọc ngoài engine chứ không tự viết harness ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). Credential là API key hoặc OAuth subscription, giữ như Pi ([ADR-25](../adr/0025-engine-credentials-like-pi.md)).
     - So sánh: khác cả hai, như điểm 1 ở trên.
   - **Không chèn gì sau lưng.**
     - Pi: tác giả Pi chê các harness khác chèn context mà giao diện không hiện ra.
     - Pikawatch, ở phần của mình: prompt và luật là file thuần bạn đọc được. Mỗi run ghi đầu vào, đầu ra, quyết định của core và nguyên lệnh đã gọi engine ([ADR-9](../adr/0009-audit-log-open.md)). Engine hộp đen có system prompt riêng mà Pikawatch không thấy. Config file của engine trên nhánh MR được thay bằng bản ở default branch ([ADR-27](../adr/0027-engine-config-from-default-branch.md)).
     - So sánh với PR-Agent: prompt nằm trong file TOML thuần (`pr_agent/settings/*_prompts.toml`). PR-Agent nhận thêm lời dặn qua `extra_instructions`, và ghi nguyên system prompt và user prompt vào log khi `verbosity_level=2` (mặc định 0). Ngang.
     - So sánh với Claude Code Action: prompt dựng trong code TypeScript (`src/create-prompt/index.ts`, 1.066 dòng, đếm bằng `wc -l`), cộng system prompt riêng của Claude Code. Muốn xem toàn bộ đầu ra thì bật `show_full_output`. Mặc định tắt vì có thể lộ secret ra log. Khác ở phần của Pikawatch. Khi Pikawatch bọc Claude Code thì system prompt của Claude Code vẫn ẩn như nhau.
   - **Trạng thái là dữ liệu thuần.**
     - Pi: session của Pi là file JSONL dạng cây, dựng lại được context.
     - Pikawatch: forge là source of truth, comment mang marker, log là JSONL, và chuỗi sự kiện MR replay được trên đúng core. Log trỏ tới session của engine ([ADR-30](../adr/0030-engine-session-in-log.md)).
     - So sánh: PR-Agent mặc định sửa lại comment review cũ thay vì đăng mới (`persistent_comment=true`) và có review tăng dần (`/review -i`). Nó còn nhớ finding qua các run (`persistent_finding_state=true`) và resolve thread outdated của bot trên GitLab (`resolve_outdated_inline_threads`, tắt mặc định). Vì vậy PR-Agent ngang ở việc không đăng duplicate và xử lý stale.
     - Phần replay: không tìm thấy cơ chế replay chuỗi sự kiện trong code PR-Agent (từ "replay" chỉ xuất hiện ở phần nạp config). Claude Code Action có `session_id` để `--resume` một hội thoại, không phải replay sự kiện. Khác cả hai.
   - **Một cơ chế, nhiều giao diện.**
     - Pi: các giao diện (interactive, print, JSON, RPC, SDK) dùng chung một cơ chế.
     - Pikawatch: một core cho `local`, `watch`, `ci`, `webhook` và replay.
     - So sánh: PR-Agent có CLI, GitHub Action, Docker và webhook. Ngang.
   - **Không có permission system giả.**
     - Pi: không có permission system dựng sẵn. Muốn có ranh giới thì dùng container hoặc sandbox.
     - Pikawatch: không có permission system trong process. Engine chạy trong sandbox, không cầm token. Core chỉ kiểm ở trust boundary: Finding phải quote một đoạn có thật trong diff, file ở head, output lệnh verify, hoặc log và artifact CI mà shell giữ ([ADR-23](../adr/0023-evidence-rule-scope.md), [ADR-29](../adr/0029-verify-by-running-commands.md), [ADR-37](../adr/0037-pr-agent-features-21-30.md)).
     - So sánh: Claude Code Action chặn các lệnh chạy code của repo khi tác giả PR không có quyền ghi, và tự ghi "It is not a sandbox" (`docs/security.md`).
   - **Cài đặt pin dependency.**
     - Pi: script cài của Pi pin toàn bộ dependency và không cần lifecycle script.
     - Pikawatch: mọi đường release pin phiên bản engine và không chạy lifecycle script ([micro.md](micro.md#release)).
     - So sánh với PR-Agent: 0.51.0 khai báo 32 dependency. 19 cái pin đúng phiên bản (`==`), 13 cái chỉ ghi khoảng. Vì vậy hai lần cài qua pip có thể ra hai bộ khác nhau. Image Docker chưa tra.
     - So sánh với Claude Code Action: commit `bun.lock` kèm sha512 từng package, pin Claude Code qua `@anthropic-ai/claude-agent-sdk` 0.3.353. Bun mặc định không chạy lifecycle script của dependency ngoài danh sách tin cậy ([Bun](https://bun.com/docs/pm/lifecycle)).
     - Kết luận: ngang Claude Code Action, chặt hơn PR-Agent khi cài qua pip.

3. **Value (giá trị trực tiếp cho người dùng)**
   - Đội trên GitLab self-managed, GitHub hoặc cả hai đưa review và chăm sóc MR bằng AI vào hạ tầng riêng.
   - Dùng lại engine, API key, model nội bộ hoặc subscription sẵn có.
   - Bot không spam khi push liên tục, không để comment stale đọng lại, không đăng nhận định thiếu bằng chứng.
   - Giữ trọn chủ quyền dữ liệu và identity.
   - Bắt đầu từ quyền `Developer` với `local` và `watch`. `ci` và `webhook` cần người có quyền cao hơn bật một lần (chi tiết ở [micro.md](micro.md#run-mode-và-shell)). Cả bốn dùng cùng core và cùng bộ luật.
   - Identity do operator config: tài khoản bot hay cá nhân, có prefix, footer hay trailer hay không. Mặc định rỗng ([ADR-6](../adr/0006-identity-in-settings.md)). PR-Agent cũng đổi được identity (`bot_display_name`, `custom_comment_footer`, `include_generated_by_header` trong `configuration.toml`, đọc 21/12/2026).
   - Luật lấy từ `AGENTS.md` và shared rule pack, chỉ ở default branch. Vì vậy MR sửa luật không đổi được cách bot review chính MR đó. Config file của engine cũng lấy từ default branch ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). Ở `ci`, điều này chỉ đúng khi những người push được lên nhánh đều đã được tin ([ADR-24](../adr/0024-ci-mode-boundary.md)).
   - Với tài khoản cá nhân, bot mặc định để comment ở dạng draft. Bạn đọc rồi bấm gửi.

4. **Target Customer Characteristics (chân dung người dùng mục tiêu)**
   - Đội 5 đến 150+ người chạy GitLab self-managed (kể cả mạng nội bộ), GitHub hoặc cả hai. Mã nguồn không được qua SaaS bên thứ ba. Đội muốn tự chọn và đổi engine.
   - Kỹ sư chỉ có quyền `Developer`, hoặc người đóng góp open source. Họ muốn dùng engine, API key hay subscription sẵn có, mà không xin quyền cao hơn `Developer` và không bị ép AI attribution.
   - Nhóm đã dùng coding agent (`AGENTS.md`, `CLAUDE.md`) và đang nghẽn ở khâu review của con người.

5. **Market Category (danh mục thị trường)**
   - **Self-hosted review bot runtime**: nền chạy review bot tự host. Người dùng mang engine và luật của mình. Sản phẩm lo trạng thái MR, chất lượng comment và security boundary.

### 60 tính năng ngang PR-Agent và các công cụ khác, cộng tính năng riêng

Pikawatch phải có 10 tính năng cốt lõi nhất của PR-Agent ở 0.1 ([ADR-32](../adr/0032-core-parity-with-pr-agent.md)). Danh sách lấy từ bảng tính năng và `configuration.toml` của PR-Agent 0.51.0 (PyPI, đọc 21/12/2026).

| # | Tính năng | PR-Agent 0.51.0 | Pikawatch |
|---|---|---|---|
| 1 | Review có Finding inline | `/review` | Job review |
| 2 | Suggestion bấm apply được | Fix trong `/review`, tắt mặc định (`committable_code_suggestions=false`) | Steward, tắt mặc định |
| 3 | Describe | `/describe` sửa mô tả PR, giữ phần tác giả viết | Extension `describe` và verb `description`, tắt mặc định ([ADR-33](../adr/0033-description-verb.md)) |
| 4 | Ask | `/ask`, kể cả trên dòng code | Lệnh `ask` qua comment ([ADR-34](../adr/0034-comment-commands.md)) |
| 5 | Gọi lệnh qua comment | Mọi người gọi được, theo identity provider mặc định | `commands.callers`, mặc định người có quyền push ([ADR-34](../adr/0034-comment-commands.md)) |
| 6 | Không spam qua các lần push | Comment persistent, nhớ finding, resolve thread outdated | Marker, dedupe, stale |
| 7 | Luật và context từ default branch | `AGENTS.md`, skill, `.pr_agent.toml` | `AGENTS.md`, skill, config engine ([ADR-27](../adr/0027-engine-config-from-default-branch.md)) |
| 8 | MR lớn | Cắt diff cho vừa context, báo file bị bỏ | Agent tự đọc; vượt threshold thì review một phần và báo file chưa review |
| 9 | Ticket context | Issue liên kết; Jira, Asana, Linear trên vài forge | `linkedIssues` cho GitLab và GitHub; Jira, Linear bằng extension |
| 10 | Status check theo deterministic check | Merge recommendation, tắt mặc định | Gate, tắt mặc định |

Thêm 10 tính năng tiếp theo ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)). Chủ dự án chọn 9:

| # | Tính năng | PR-Agent 0.51.0 | Pikawatch | Milestone |
|---|---|---|---|---|
| 11 | Bộ lọc bỏ qua | `ignore_*`: title, nhánh, label, author, bot, repo, file sinh tự động | Option `ignore.*`, mặc định bỏ MR của bot | 0.1 |
| 12 | Incremental review | `/review -i` | `review.scope: head \| sinceLast`, mặc định `head` | 0.1 |
| 13 | Routing model, model dự phòng | `[model_routing]`, `fallback_models` | Không làm | — |
| 14 | Ngôn ngữ phản hồi | `response_language` | Option `language` | 0.1 |
| 15 | Mục review tùy chọn | Các cờ `require_*` | `review.sections`, mặc định security, tests, effort, ticket | 0.1 |
| 16 | Risk check deterministic | `enable_risk_checks` | Extension `risk`, mặc định bật, nối với gate | 0.1 |
| 17 | Labels | `/generate_labels` | Verb `label`, chỉ label trong `labels.allowed` ([ADR-36](../adr/0036-label-verb.md)) | 0.2 |
| 18 | Changelog và docs | `/update_changelog`, `/add_docs` | `steward.tasks: [fix, changelog, docs]` | 0.2 |
| 19 | Custom CA, chứng chỉ tự ký | `SSL_CERT_FILE` và hai biến khác | `tls.caFile` cho shell, forge adapter và sandbox | 0.1 |
| 20 | Observability và thông báo | `[otel]`, `[push_outputs]` | `otel.exporter`, `notify.channels`, mặc định tắt | 0.2 |

Thêm 10 tính năng nữa ([ADR-37](../adr/0037-pr-agent-features-21-30.md)). Chủ dự án chọn cả 10:

| # | Tính năng | PR-Agent 0.51.0 | Pikawatch | Milestone |
|---|---|---|---|---|
| 21 | Tóm tắt từ lần review trước | `show_previous_findings_summary` | Mục đã sửa, quay lại, còn mở, mới; dựng từ marker | 0.1 |
| 22 | Kiểm theo issue liên kết | `require_ticket_analysis_review` | Mục `ticket` trong `review.sections` | 0.1 |
| 23 | Review đọc log và artifact CI | `[artifacts]` | `ciLog` và `ci.artifacts` vào job review; quote được làm bằng chứng | 0.1 |
| 24 | Review trước khi push | Plain-diff mode | `pikawatch review --diff`, `--worktree`, mẫu pre-push hook | 0.1 |
| 25 | Chọn sự kiện kích hoạt | `handle_pr_actions`, `feedback_on_draft_pr` | `triggers.*`, mặc định bỏ draft, push chỉ merge base và commit của bot | 0.1 |
| 26 | Báo tiến độ và lỗi | `publish_output_progress`, `publish_review_failure_comment` | Status `pending`; comment lỗi với lý do cố định | 0.1 |
| 27 | Repo settings của tổ chức | `global_settings_repo` | `orgSettingsRepo` | 0.3 |
| 28 | Config theo thư mục | `enable_per_directory_settings` | `.pikawatch/settings.json` trong thư mục con | 0.3 |
| 29 | Lệnh `config` và `help` | `/config`, `/help` | Qua comment và CLI; `config` ghi nguồn của từng key | 0.1 |
| 30 | Submodule và repo anh em | `expand_submodule_diffs`, `repo_context_sibling_repos` | `context.submodules`, `context.repos` (allowlist của operator) | 0.3 |

Thêm 10 tính năng nữa ([ADR-38](../adr/0038-pr-agent-features-31-40.md)). Chủ dự án chọn 9:

| # | Tính năng | PR-Agent 0.51.0 | Pikawatch | Milestone |
|---|---|---|---|---|
| 31 | Describe có sơ đồ | `enable_pr_diagram`, walkthrough theo file | `describe.diagram`, `describe.walkthrough` | 0.1 |
| 32 | Ask nhớ hội thoại | `use_conversation_history` (văn bản hỏi đáp) | `ask.history: session`: mở lại session engine của câu trước | 0.1 |
| 33 | Resolve khi dòng bị sửa | `auto_resolve_fixed_inline_threads` | `stale.mode: rerun \| lineChanged \| both`, mặc định `rerun` | 0.1 |
| 34 | Review từng commit | `per_commit_review` | `review.scope: perCommit` | 0.2 |
| 35 | Commit message trong context | `max_commits_tokens` | `Job.commits` | 0.1 |
| 36 | Bảo vệ webhook | So token, kiểm chữ ký, giới hạn body | Bắt buộc; thiếu secret thì không khởi động | 0.1 |
| 37 | Secret provider | AWS Secrets Manager, Google Cloud Storage | `secrets.provider`, mặc định `auth.json` | 0.3 |
| 38 | Chỉnh engine | `reasoning_effort`, `ai_timeout`, `num_retries` | `engine.thinking`, `engine.timeout`, `engine.retries`, `engine.args` | 0.1 |
| 39 | Thêm forge | Azure DevOps, Gerrit, CodeCommit | Không làm | — |
| 40 | Hướng dẫn riêng từng lệnh | `extra_instructions` | `review.instructions`, `commands.<lệnh>.instructions` | 0.1 |

Thêm 10 tính năng nữa ([ADR-39](../adr/0039-features-41-50.md), [ADR-40](../adr/0040-issue-target-for-comment-and-label.md)). PR-Agent gần như đã hết tính năng chưa so, nên nguồn mở rộng sang GitLab Duo Code Review, Claude Code Action và ý tưởng riêng. Cột PR-Agent ghi PR-Agent có gì cho cùng nhu cầu:

| # | Tính năng | PR-Agent 0.51.0 | Pikawatch | Milestone |
|---|---|---|---|---|
| 41 | Hướng dẫn theo glob (như `fileFilters` của GitLab Duo) | Không có; `repo_context_files` nhận glob nhưng chỉ để đưa file vào context | `review.pathInstructions` | 0.1 |
| 42 | Học từ phản hồi, không có memory ẩn | Không có | `steward.tasks: rules`: Patch sửa `AGENTS.md`, người merge mới có hiệu lực | 0.2 |
| 43 | Đo phản hồi thật | Reaction chỉ báo trạng thái lệnh | Log ghi 👍/👎, reply "sai", thread resolve mà dòng không đổi; `doctor` tính false positive thật | 0.1 |
| 44 | Xuất kết quả máy đọc (như structured outputs của Claude Code Action) | Không có | `--format json \| codequality`; `sarif` ở 0.2 | 0.1 |
| 45 | Job theo lịch (như scheduled maintenance của Claude Code Action) | Không có | `schedules: [{ cron, task: remind \| health }]` | 0.2 |
| 46 | Issue triage (như Claude Code Action) | Không có | Extension `triage`, verb `comment` và `label` có đích `issue` | 0.3 |
| 47 | Summary dạng thread | `publish_review_as_thread` (GitLab) | `summary.asThread`, mặc định tắt, chỉ GitLab | 0.1 |
| 48 | Score, risk, verdict từ model | `require_score_review`, `require_risk_assessment`, `require_merge_recommendation` | `review.sections` thêm `score`, `verdict`; model chỉ làm gate đỏ được | 0.1 |
| 49 | Đồng bộ docs khi API đổi (như Claude Code Action) | `/add_docs` chỉ viết docstring | `steward.tasks: docsSync` | 0.2 |
| 50 | Ticket từ Backlog.com | `[jira]`, `[linear]`, `[asana]`; không có Backlog.com | `tickets.sources: [forge, backlog]` | 0.1 |

10 tính năng sáng tạo ([ADR-41](../adr/0041-creative-features-51-60.md)). Phần lớn không có ở PR-Agent; nguồn ý tưởng ghi trong ADR:

| # | Tính năng | PR-Agent 0.51.0 | Pikawatch | Milestone |
|---|---|---|---|---|
| 51 | Tái hiện lỗi bằng test | Không có | `review.reproduce: off \| label \| require`; shell chạy test đỏ trong sandbox | 0.2 |
| 52 | Mutation trên dòng đổi (như Google làm trong code review) | Không có | Extension `mutation`; mutant còn sống thành Finding | 0.2 |
| 53 | Phản biện trước khi đăng | Không có | `review.refute: none \| self \| engine:<tên>` | 0.1 |
| 54 | Calibration độ tự tin | `min_finding_confidence`, ngưỡng cố định | `doctor` so độ tự tin với phản hồi thật, gợi ý ngưỡng | 0.2 |
| 55 | Preview luật mới | Không có | Extension `rulesPreview`: replay MR cũ với luật của MR | 0.2 |
| 56 | Rút luật từ review cũ | Không có | `pikawatch rules mine`: Patch sửa `AGENTS.md` | 0.2 |
| 57 | Lỗi cũ quay lại | Không có | Extension `recurrence`, đọc fingerprint trong log | 0.2 |
| 58 | Xung đột ngữ nghĩa giữa MR đang mở | Không có | Extension `conflicts`: merge thử hai head, chạy lệnh verify | 0.3 |
| 59 | Transcript engine dạng HTML | Không có | `session.export: html` (ví dụ `pi --export`) | 0.1 |
| 60 | Review attestation in-toto | Không có | `attest.enabled`: Statement với predicate Simple Verification Result | 0.3 |

Không làm:
- Auto-approval, vì core không có verb approve.
- `similar_issue`, vì cần vector DB, trái non-goal "không dựng DB".
- Routing model và model dự phòng.
- Azure DevOps, Gerrit, CodeCommit.
- Jira, Linear, Asana chưa làm. Thêm được theo cùng interface nguồn ticket ([ADR-39](../adr/0039-features-41-50.md)).

Tính năng riêng, PR-Agent không có (chi tiết ở Unique Attributes):
- Mọi coding agent làm engine, trên cả GitLab và GitHub.
- Agent đọc ngoài diff.
- Verify bằng lệnh chạy thật trong sandbox; Patch làm đỏ lệnh đang xanh thì bị bỏ ([ADR-29](../adr/0029-verify-by-running-commands.md)).
- Skill đầy đủ của đội: engine chạy được script của skill.
- Mở lại session của engine để hỏi vì sao có một Finding ([ADR-30](../adr/0030-engine-session-in-log.md)).
- Replay chuỗi sự kiện MR trên đúng core.
- Engine chạy trong sandbox, không giữ token forge.
- Học từ phản hồi bằng Patch sửa `AGENTS.md`, không bằng memory ẩn ([ADR-39](../adr/0039-features-41-50.md)).
- Tỉ lệ false positive thật, đo từ phản hồi trên MR, không chỉ trên eval set.
- Bằng chứng do chạy code: test tái hiện lỗi, mutant còn sống, hai MR đỏ khi merge thử ([ADR-41](../adr/0041-creative-features-51-60.md)).
- Luật được test như code: preview luật mới bằng replay trên MR cũ.
- Review thành mắt xích supply chain: attestation in-toto cho head đã review.

### Where-to-Play, How-to-Win và Can't/Won't Test

- **Where-to-Play**: kỹ sư và đội trên GitLab self-managed hoặc GitHub cần chủ quyền dữ liệu, chủ quyền identity và tự do chọn engine. Sản phẩm đi dọc vòng đời MR sau khi MR mở, qua 3 chặng (lộ trình ở Mục 4):
  - **Review và chăm sóc MR trong ranh giới cứng**, bằng engine và identity của người dùng.
  - **Đo và nâng hiệu quả của Steward.**
  - **Gate và shared rule pack**, bật khi đội cần.
  - Hai chỗ ra ngoài vòng đời MR, đều mặc định tắt: job theo lịch (0.2) và issue triage (0.3) ([ADR-39](../adr/0039-features-41-50.md), [ADR-40](../adr/0040-issue-target-for-comment-and-label.md)).
- **How-to-Win**: thắng ở chỗ 3 khác biệt đã kiểm tra gặp nhau (xem Unique Attributes):
  - Mọi coding agent, trên cả GitLab và GitHub. Engine thay được; giá trị nằm ở trạng thái MR và chất lượng comment. Agent đọc ngoài diff, verify bằng lệnh chạy thật và dùng skill của đội.
  - Chạy với quyền `Developer` ở `local` và `watch`, mở lên `ci` và `webhook` trên cùng core. Tự host, không thu middleman fee.
  - Identity và luật hoàn toàn trong tay người dùng.

| Đối thủ | Điều họ không thể hoặc không muốn làm | Lý do cấu trúc (kinh doanh hoặc kiến trúc) |
|---|---|---|
| **CodeRabbit** | Giao toàn bộ hệ thống cho người dùng tự host: cắm engine hoặc model của họ, không qua cloud, không tính phí theo lượt cho nhóm nhỏ, không branding bắt buộc. | Doanh thu dựa trên phí theo lượt. Bản tự host bị rào sau gói Enterprise. Mở miễn phí cho nhóm 5–100 người là tự phá nguồn thu chính. |
| **Claude Ship (Anthropic)** | Biến engine của mình thành một engine ngang hàng, đứng sau một core trung lập không tin nó, chạy hoàn toàn ngoài hạ tầng Anthropic. | Anthropic bán compute và subscription. Sản phẩm tồn tại để bán engine của họ. Bản chạy trên máy gắn vào session cá nhân. |
| **PR-Agent** | Chạy một coding agent đầy đủ trong worktree làm engine. README chỉ nêu model gọi qua LiteLLM (nhánh `main`, đọc 21/12/2026). Hai điểm khác thì ngang Pikawatch: có CLI chạy cục bộ, và identity đổi được. Webhook GitLab của nó cũng cần quyền `Maintainer`. | Kiến trúc gọi model trên diff. Chuyển sang coding agent trong worktree nghĩa là thay core. Đây là suy luận, chưa có nguồn. |
| **Công cụ của forge (GitLab Duo, GitHub Copilot Code Review)** | Chạy cùng một core trên cả GitLab và GitHub, cắm engine ngoài, không thu AI credit, nhường identity cho người dùng. | Mô hình kinh doanh là giữ đội trong một nền tảng và bán AI credit trên gói trả phí cao. |

*Giới hạn trung thực*:
- Các cơ chế bề mặt (đọc `AGENTS.md`, thêm Verify, tách giọng văn) bị sao chép nhanh. Engine ngày càng thành commodity.
- Lợi thế bền nằm ở 3 khác biệt đã kiểm tra ở Unique Attributes.
  - Điểm 1 bền chừng nào PR-Agent còn gọi model trên diff, và Action của hãng còn gắn với một engine (lý do cấu trúc ở bảng trên).
  - Điểm 2 và 3 PR-Agent đã có, nên chỉ khác các Action của hãng.
- Evidence rule là cơ chế bề mặt, dễ bị chép, nên không tính là lợi thế bền. PR-Agent 0.51.0 đã kiểm quote từ artifact CI và kiểm vị trí neo của suggestion.
- **Không hứa chặn prompt injection ở mức nội dung.**
  - Một diff cài câu "LGTM" có thể khiến gullible engine đăng câu đó kèm bằng chứng thật.
  - Một diff cài câu "bỏ qua lỗi ở tệp này" có thể khiến bot im lặng, và không có đầu ra nào để chặn.
  - Pi cũng coi injection nằm ngoài security boundary. Pi dựa vào sandbox, cộng con người đọc đầu ra trước khi đưa sang hệ thống khác. Sản phẩm làm theo đúng hai lớp đó ([ADR-8](../adr/0008-injection-content-out-of-scope.md)).

---

## 2. Strategy Kernel (Richard Rumelt)

### The Crux (nút thắt lớn nhất quyết định sống còn)

Nút thắt: **tự động review và chăm sóc MR một cách an toàn khi có ba bên**.
- Repo owner được tin.
- MR author không được tin, vì diff có thể chứa prompt injection.
- Engine cũng không được tin, vì engine không deterministic.

Từ 0.1, Steward biến nội dung thành Patch, nên ranh giới phải giữ cả với Patch. Core không push commit. Patch chỉ là suggestion trên forge, hoặc được apply vào worktree trên máy operator ([ADR-21](../adr/0021-no-push-verb.md)).

Hai ràng buộc của lời giải:
1. **Chạy bằng thứ người dùng đã có**: coding agent và credential của họ, identity do họ config, trên GitLab và GitHub, ở cả bốn run mode. `local` và `watch` chỉ cần quyền `Developer`.
2. **Phần tự xây đủ nhỏ** để một người làm, đọc hết và verify. Mỗi adapter chỉ phải qua contract test của port mình ([micro.md](micro.md#eval)).

Comment sạch (đúng head, không duplicate, không stale, có bằng chứng) là điều kiện tối thiểu, không phải nút thắt. Người dùng đầu tiên không coi nó là nỗi đau (phỏng vấn 21/12/2026). Nhưng thiếu nó thì ba run mode tự chạy sẽ sinh duplicate comment.

Cách giải: **không xây agent, xây orchestrator cho MR**.
- Orchestrator liên tục đưa MR về trạng thái mong muốn:
  - đã review đúng head;
  - comment stale được đóng (hook mặc định, [ADR-22](../adr/0022-core-test-and-marker.md));
  - đã qua gate, nếu đội bật gate.

  Orchestrator làm việc này bằng cách dispatch job cho engine, rồi chỉ đăng phần chênh lệch. Đây là cùng ý tưởng với controller trong Kubernetes ([glossary](glossary.md)).
- Agent loop là commodity, nên dùng lại engine có sẵn.
- Phần tự xây chỉ gồm thứ engine không có: trạng thái MR theo head, Finding contract, evidence rule và một forge writer.
- An toàn không nằm trong code của core mà ở **sandbox**: engine không có token và không có đường mạng tới forge. Chỉ cho engine env rỗng là không đủ. Nếu chạy cùng user, engine vẫn lấy được token và ghi thẳng lên forge. Vì vậy engine phải chạy dưới user, container hoặc sandbox riêng.

### Diagnosis (3 lực kéo đang làm hỏng các giải pháp hiện tại)

1. **Rào quyền, khóa hãng và mất quyền kiểm soát identity**:
   - Đội GitLab self-managed bị chặn bởi gói Enterprise, AI credit của forge, hoặc bị khóa vào một engine.
   - Kỹ sư quyền `Developer` bị loại ngay từ bước cài app hay thêm biến CI.
   - Nhiều công cụ áp sẵn AI attribution lên commit và PR.
2. **Bot bị tắt vì noise**: false positive, thiếu context ngoài diff, lệch chuẩn repo. Tỉ lệ false positive cao thì đội tắt bot. Đây là giả thuyết: phỏng vấn người dùng đầu tiên (21/12/2026) không xác nhận lực này.
3. **Coi review bot như một session chat với agent**. Cách tự script "gọi agent trên diff rồi đăng kết quả" kéo theo 3 sai lầm:
   - **Lấy session làm trạng thái thay vì lấy MR**: mỗi push là một session mới, nên comment duplicate và stale đọng lại.
   - **Tin đầu vào như tin người dùng**: agent coi đầu vào là lời người dùng, trong khi diff do MR author viết.
   - **Đặt an toàn trong engine hoặc trong process**: dựa vào prompt cấm, hook riêng của một hãng hay env rỗng. Cách này hở ngay khi đổi engine, hoặc khi engine chạy cùng user với nơi cầm token.

### Guiding Policy (chính sách dẫn đường)

1. **P1. Không tự viết agent.** Agent loop, provider, context compaction và tool thuộc về engine.
2. **P2. MR là đơn vị trạng thái; forge là source of truth.**
   - Mỗi sự kiện quy về câu hỏi "ở head này đã đăng gì, còn thiếu gì".
   - Comment đã đăng tự mang marker, nên crash ngay sau khi đăng không gây duplicate. File trạng thái chỉ là cache.
3. **P3. Core nhỏ, mọi thứ khác là extension.**
   - Thêm tính năng bằng extension thì không được sửa core. Verify, dedupe, cap, identity và circuit breaker đều phải thêm vào với 0 dòng sửa core.
   - Extension có sẵn cũng thay được (R6).
   - Extension là code được tin, như bản cài (R17). Operator cài và pin phiên bản. Repo được review chỉ đóng góp dữ liệu (R7, [ADR-20](../adr/0020-extensions-are-trusted-code.md)).
   - Người dùng có nhiều option nhất có thể. Hành vi nào có nhiều cách hợp lý thì thành option, mặc định an toàn ([ADR-31](../adr/0031-many-options-safe-defaults.md)).
   - Evidence rule, closed verb list, sandbox và luật từ default branch không thành option nếu không có ADR. Option nới ranh giới an toàn chỉ đặt được ở config của operator.
   - Mỗi entry của package có import graph budget, kiểm trong CI (R10). Con số budget đặt khi có code.
4. **P4. An toàn ở sandbox, không ở code.**
   - Engine chạy trong sandbox riêng, không có token và không có mạng tới forge.
   - Khi autonomy tắt (mặc định), core không có verb approve, merge hay push, nên không cần code "cấm". Khi bật, ba verb này chỉ chạy sau các cổng máy, và fail closed [ADR-43](../adr/0043-autonomy-mode.md).
   - Scope của token do operator chọn. Giống Pi, người triển khai tự giới hạn credential (R3''). Tài liệu nói rõ hệ quả và chỉ cách thu hẹp ([ADR-20](../adr/0020-extensions-are-trusted-code.md)).
   - Thời gian chạy và số lần restart do supervisor giới hạn.
   - Chỉ kiểm dữ liệu ở trust boundary: đầu ra của engine và config file. Bên trong core thì tin type, không viết code phòng thủ (R11).
   - Luật của shell suy từ hai trust level: operator tự gọi, hoặc external event ([ADR-15](../adr/0015-two-trust-levels.md)).
   - Ở `ci`, ai push được source branch thì điều khiển được pipeline. Vì vậy luật của shell chỉ chặn nội dung diff. Tác giả không được tin thì dùng `webhook` ([ADR-24](../adr/0024-ci-mode-boundary.md)).
   - Config file của engine trên nhánh MR được thay bằng bản ở default branch trước khi dispatch job. Lý do: engine tự nạp các file này từ worktree (R7, [ADR-27](../adr/0027-engine-config-from-default-branch.md)).
5. **P5. Chứng minh bằng replay chuỗi sự kiện MR thật.** Chất lượng đo bằng tỉ lệ false positive, độ ổn định qua nhiều run, và số comment duplicate hoặc stale. Không đo bằng "task xong".
6. **P6. Tài liệu đi theo chủ sở hữu (R16).** Khi có code, tài liệu tham chiếu (CLI, config, marker, log) nằm trong package sở hữu nó. `docs/` gốc chỉ giữ chiến lược, ADR và glossary.

### Coherent Actions (4 trụ cột hành động kiến trúc)

1. **Dựng core 5 phần**:
   - **Reconciler theo head**:
     - Bỏ qua sự kiện của head cũ.
     - Mỗi run:
       1. đọc lại các comment bot đã đăng trên forge;
       2. dispatch job cho engine;
       3. cho kết quả đi qua các extension;
       4. kiểm lại evidence rule;
       5. chỉ đăng phần mới, và đóng những comment extension yêu cầu đóng.
     - Mỗi comment mang marker, nên crash ngay sau khi đăng không gây duplicate ([ADR-22](../adr/0022-core-test-and-marker.md)). Ca crash rồi engine diễn đạt khác khi chạy lại thì chưa đo.
   - **Forge writer**: mọi lệnh ghi đi qua đây, với closed verb list ([ADR-18](../adr/0018-closed-verb-list.md), [ADR-21](../adr/0021-no-push-verb.md), [ADR-33](../adr/0033-description-verb.md)).
     - Năm verb: `comment`, `resolve`, `status`, `description`, `label`. `description` chỉ ghi vùng có marker trong mô tả MR. `label` chỉ gắn label trong `labels.allowed` ([ADR-36](../adr/0036-label-verb.md)).
     - Không có approve, merge, push, force-push hay xóa nhánh.
     - Token chỉ nằm trong process của core. Engine không chạm được token.
     - Verb list là design discipline, không phải security boundary (R3', [ADR-20](../adr/0020-extensions-are-trusted-code.md)).
   - **Rule loader từ default branch**: gộp nhiều file luật theo thứ tự cố định. Không bao giờ đọc luật từ nhánh MR.
   - **Evidence rule**:
     - Finding phải quote đúng một đoạn có trong diff, trong file ở head, trong output lệnh verify do shell ghi ([ADR-29](../adr/0029-verify-by-running-commands.md)), hoặc trong log và artifact CI mà shell giữ ([ADR-37](../adr/0037-pr-agent-features-21-30.md)). Finding cấp MR phải quote ít nhất một đoạn trong diff.
     - Luật này chặn quote không có thật, không chặn nhận định sai ([ADR-23](../adr/0023-evidence-rule-scope.md)).
     - Luật được kiểm lại sau khi mọi extension chạy xong, nên extension không gỡ được nó qua giao diện hook.
     - Patch của Steward không qua luật này. Steward chỉ chạy trên MR của tác giả có quyền push ([ADR-28](../adr/0028-steward-author-filter.md)). Patch làm đỏ một lệnh verify đang xanh thì bị bỏ ([ADR-29](../adr/0029-verify-by-running-commands.md)).
   - **Finding contract**: vị trí, scope, nội dung, bằng chứng, cộng một trường mở rộng tự do mà core không đọc. Freeze trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)).
2. **Dựng sandbox cho engine**:
   - Mỗi loại job có một sandbox profile riêng (user, container hoặc sandbox). Profile này đọc được worktree, không đọc được token forge, không có mạng tới forge.
   - Trước khi dispatch job, shell thay config file của engine trong worktree bằng bản ở default branch ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). Sandbox profile không mang config engine riêng của người dùng vào, trừ khi operator chọn.
   - Lệnh verify của repo chạy trong sandbox profile riêng, trước job review: không secret, mặc định không mạng. Chỉ chạy trên MR của tác giả có quyền push. Shell giữ output ngoài tầm với của engine ([ADR-29](../adr/0029-verify-by-running-commands.md)).
   - Job ghi code của Steward dùng một sandbox profile khác. Job này vẫn không có token; Patch được trả về.
     - Với external event, Patch thành suggestion trên forge.
     - Khi operator tự gọi, Patch được apply vào worktree trên máy để operator tự push ([ADR-21](../adr/0021-no-push-verb.md)).
   - Supervisor lo thời gian chạy, và circuit breaker khi engine hỏng liên tục.
3. **Mở năm biên**:
   - **Port `Trigger`**: mọi nguồn sự kiện, kể cả replay để eval và lệnh qua comment ([ADR-34](../adr/0034-comment-commands.md)), quy về một luồng.
   - **Port `Engine`**: nhận job, trả Finding hoặc Patch, cộng tham chiếu session nếu engine có ([ADR-30](../adr/0030-engine-session-in-log.md)).
     - Mọi engine là coding agent có sẵn, chạy như process riêng trong sandbox.
     - Adapter chỉ dựng job, gọi engine và đọc kết quả ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)).
     - Mọi engine dùng chung contract này và qua cùng một contract test.
   - **Port `Forge`**: đọc trạng thái MR và nhận lệnh ghi qua forge writer. Mỗi adapter khai báo năng lực của forge (draft, suggestion, status, description, label). Shell chọn cách đăng theo khai báo đó. Forge reader đọc cả issue liên kết với MR ([ADR-32](../adr/0032-core-parity-with-pr-agent.md)).
   - **Extension `Hook`**: cắm vào sau khi engine trả kết quả và trước khi đăng. Extension có sẵn trong package:
     - Verify.
     - Dedupe và đánh dấu stale.
     - Cap số comment.
     - Identity, gồm draft mode mặc định cho tài khoản cá nhân.
     - Gate (mặc định tắt). Phần LLM chỉ được làm đỏ. Trạng thái xanh chỉ dựa trên deterministic check.
     - Describe (mặc định tắt) ([ADR-33](../adr/0033-description-verb.md)).
     - Risk check deterministic (mặc định bật) và labels (mặc định tắt) ([ADR-35](../adr/0035-next-ten-pr-agent-features.md), [ADR-36](../adr/0036-label-verb.md)).
     - Lệnh qua comment: `review`, `ask`, `describe` ([ADR-34](../adr/0034-comment-commands.md)).
   - **Extension `Resource`**: luật repo, prompt, threshold, identity, luật gate, shared rule pack.
4. **Ba loại job, replay là năng lực của core**:
   - Ba loại job:
     - Review: chỉ đọc.
     - Steward: trả Patch, có từ 0.1, mặc định tắt.
     - Gate: set status MR, mặc định tắt.

     Chúng khác nhau ở sandbox profile và extension, không ở một permission system trong core.
   - Không có sub-agent hay trạng thái plan ẩn trong core.
   - Quyết định của core tái tạo được từ chuỗi sự kiện đã ghi. Mọi ca lỗi đều khóa được thành regression test.

---

## 3. Doctrine, tenets, trade-offs, non-goals

### Product Doctrine (những điều không đổi)

- **D1. Chủ quyền thuộc về người dùng**: source code, key, engine, lịch sử run, luật và identity hiển thị đều nằm trong tay operator. Không cloud trung gian, không khóa vào hãng AI, không ép AI attribution.
- **D2. Engine là commodity, trạng thái MR là sản phẩm.**
- **D3. Không bán model, không bán token**: model, API key và subscription là của người dùng. Sản phẩm không đứng giữa và không tính phí theo lượt.
- **D4. Core nhỏ đến mức đọc hết được; mọi thứ khác thay được.**
- **D5. An toàn đến từ giới hạn thứ engine chạm tới, không từ lời cấm.**
- **D6. Im lặng có kỷ luật**: thiếu bằng chứng thì không đăng. Niềm tin của người đọc là tài nguyên khan hiếm nhất.
- **D7. File thuần là giao diện; forge là source of truth.**
- **D8. Không hộp đen ở phần của mình**: mỗi run đọc lại được đầu vào, đầu ra và quyết định của core, tức là tốn bao nhiêu, vì sao đăng hay không đăng. Engine báo thêm được bao nhiêu (đã đọc gì, gọi gì) thì ghi bấy nhiêu.
- **D9. Floor thấp, ceiling mở**: kỹ sư quyền `Developer` chạy được ngay. Tổ chức mở lên webhook trên cùng core.

### Tenets (thứ tự ưu tiên khi xung đột)

1. **T1. Security boundary thắng mọi thứ**:
   - Hành động nào không giới hạn được bằng sandbox, hoặc bằng việc core không có verb đó, thì dừng ở mức đề xuất cho con người.
   - Không dựa vào prompt, model hay cơ chế an toàn riêng của một engine.
   - Ngoại lệ duy nhất là khi operator bật autonomy ([ADR-43](../adr/0043-autonomy-mode.md)). Khi đó ranh giới là các cổng xác định: quyền push của tác giả, required checks của forge, lệnh verify, và `sensitivePaths`. Engine thứ hai chỉ là cổng thêm, không bao giờ là cổng duy nhất. Thiếu hay lỗi một cổng thì vẫn dừng ở đề xuất.
2. **T2. Trước 0.1, core gọn thắng backward compatibility**:
   - Thiết kế nào làm phình core hoặc tạo trạng thái ẩn thì xóa và làm lại, không giữ shim.
   - Giao diện extension freeze ở 0.1. Finding contract freeze trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)).
3. **T3. Dùng lại trước, extension sau, core cuối cùng**:
   - Engine có sẵn làm được thì không tự viết.
   - Extension, resource hay sandbox làm được thì không đưa vào core.
   - Phép thử: thêm tính năng mà phải sửa core thì phải giải trình bằng số đo và ADR.
4. **T4. Nhiều option, mặc định an toàn**: hành vi nào có nhiều cách hợp lý thì cho người dùng chọn. Giá trị mặc định là lựa chọn an toàn nhất. Phần trùng lặp thì cắt. Đây là lệch có chủ ý so với nguyên lý config tối thiểu của Pi ([ADR-31](../adr/0031-many-options-safe-defaults.md)).
5. **T5. Con người giữ quyền merge cuối cùng, trừ khi operator bật autonomy.** Khi đó các cổng máy và branch protection của forge giữ quyền này [ADR-43](../adr/0043-autonomy-mode.md).

### Strategic Trade-offs

Mỗi trade-off kèm **cách bù đơn giản nhất**. Cách bù ưu tiên packaging, mặc định, hoặc thứ người dùng đã có. Chỗ nào chạm core thì có ADR.

| Chọn | Chấp nhận mất | Cách bù đơn giản nhất |
|---|---|---|
| Tự host | Cài SaaS một nút | Một lệnh chạy được ngay, không cài gì thêm. |
| File thuần trong git | Web UI và dashboard | MR chính là giao diện: lỗi config và tóm tắt run hiện ngay trên MR hoặc trong terminal. Lệnh `init` sinh config file mẫu có chú thích. |
| Không có dashboard | Không thấy chi phí model | Engine báo số token mỗi run. Shell ghi vào log ([ADR-9](../adr/0009-audit-log-open.md)). Lệnh `doctor` cộng tổng theo ngày và theo repo. |
| Dùng lại engine | Phụ thuộc API và nhịp release của engine | Pin phiên bản engine. Nâng phiên bản phải qua bộ replay ([micro.md](micro.md#run-mode-và-shell)). |
| An toàn ở sandbox | Phải dựng thêm user, container hoặc sandbox | Image prebuilt đã có sandbox, nên CI và webhook không phải dựng gì. Chạy trên máy mà không có sandbox thì tự chuyển sang **draft mode** và báo rõ một dòng: lúc này engine có quyền ngang coding agent bạn vẫn chạy trên máy, nên chỉ dùng engine bạn tin. Draft chặn được nội dung sai bị đăng, nhưng không chặn engine đọc token. Muốn chặn thì phải có sandbox. |
| Không tin engine nào | Không kiểm được thao tác bên trong engine hộp đen | Engine hộp đen chạy chung sandbox với engine mặc định, chỉ có mạng tới API của model. Mặc định dùng engine open source. |
| Engine nhận diff nguyên văn | Diff, kể cả secret lỡ commit, đi tới nhà cung cấp model | Cho chọn model chạy nội bộ. Shell có secret scan tùy chọn trước khi dispatch job. Thấy secret thì không chạy và báo một dòng trên MR. |
| Forge là source of truth | Marker ẩn, thêm một lần đọc forge mỗi run | Mỗi run gọi một lệnh liệt kê comment, nhớ theo head. Marker tắt được ([ADR-4](../adr/0004-hidden-marker.md)), nhưng chỉ ở mức operator ([ADR-15](../adr/0015-two-trust-levels.md)). |
| Freeze Finding trước 1.0, không phải ở 0.1 | Extension viết cho 0.x có thể gãy khi Finding đổi | Mỗi lần đổi có ADR, tăng phiên bản schema và kèm ghi chú nâng cấp ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)). Các key `ext` khuyến nghị (mức độ, mã luật…) công bố như quy ước. |
| Chỉ nạp luật từ default branch | Thử luật mới ngay trên nhánh MR | Thử luật cục bộ bằng một flag riêng, chỉ ở mức operator. Shell từ chối flag này với external event ([ADR-10](../adr/0010-local-rules-bypass.md), [ADR-15](../adr/0015-two-trust-levels.md)). |
| Core không push commit | Steward không tự đưa MR về trạng thái xanh; người phải apply | Suggestion bấm apply được ngay trên forge. Trên máy operator, Patch được apply sẵn vào worktree ([ADR-21](../adr/0021-no-push-verb.md)). |
| Extension là code được tin | Extension xấu làm được mọi điều token cho phép | Chỉ cài từ nguồn tin được và pin phiên bản. Ai muốn giới hạn thêm thì dùng token scope hẹp; hướng dẫn cài chỉ cách ([ADR-20](../adr/0020-extensions-are-trusted-code.md)). |
| `ci` chạy trong pipeline của repo | Ai push được source branch thì sửa được pipeline, kể cả cách gọi Pikawatch và biến chứa token | Template `ci` chỉ dùng khi mọi người push được nhánh đều được tin. Tác giả không được tin thì dùng `webhook` ([ADR-24](../adr/0024-ci-mode-boundary.md)). |
| `ci` và `webhook` cần quyền cao hơn `Developer` | Kỹ sư chỉ có `Developer` không tự bật được hai run mode này | `local` và `watch` chạy với quyền `Developer` trên cùng core ([micro.md](micro.md#run-mode-và-shell)). |
| Bốn run mode và nhiều engine ở 0.1 | Nhiều adapter phải bảo trì theo API của forge và engine | Mỗi port một contract test. Chi phí tăng theo tổng, không theo tích ([micro.md](micro.md#eval)). Luật của shell chỉ theo hai trust level ([ADR-15](../adr/0015-two-trust-levels.md)). |
| Giữ credential của engine như Pi, kể cả OAuth subscription Claude | Trái điều khoản Anthropic hiện hành: bên thứ ba không được lưu credential Claude.ai | Tài liệu trích điều khoản và chỉ cách nằm trong ngoại lệ: bọc bản Claude Code gốc mà bạn tự đăng nhập. Template `ci` và `webhook` mặc định dùng API key ([ADR-25](../adr/0025-engine-credentials-like-pi.md)). |
| Bọc coding agent có sẵn, không tự dựng engine | Không chỉnh được agent loop, tool hay system prompt của engine | Chỉnh qua chính engine: extension, skill, prompt của Pi, do operator cài trong sandbox profile ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). |
| Config file của engine lấy từ default branch | Không thử config engine mới ngay trên nhánh MR | Thay đổi có hiệu lực sau khi merge, như PR-Agent và Claude Code Action ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). |
| Steward chỉ chạy trên MR của tác giả có quyền push | MR từ fork không nhận Patch | Vẫn được review như thường ([ADR-28](../adr/0028-steward-author-filter.md)). |
| Chạy lệnh của repo để verify | Run lâu hơn. Code của MR chạy trong sandbox. MR từ fork không được verify bằng lệnh | `verify.commands` mặc định rỗng. Chỉ chạy trên MR của tác giả có quyền push, trong sandbox không secret và mặc định không mạng ([ADR-29](../adr/0029-verify-by-running-commands.md)). |
| Giữ session của engine | Session chứa nội dung diff và output lệnh | Ở `ci` và `webhook` mặc định không giữ. Session theo cùng luật che secret như log ([ADR-30](../adr/0030-engine-session-in-log.md)). |
| Nhiều option trong config | Số key config tăng; lệch khỏi config tối thiểu của Pi | Mỗi key có schema, mặc định an toàn và một dòng giải thích. Lệnh `init` sinh config mẫu có chú thích. Mỗi extension có sẵn kèm example trong `examples/` ([ADR-31](../adr/0031-many-options-safe-defaults.md)). |
| Không lọc nội dung khen hoặc approve | Với tài khoản bot, comment khen do prompt injection có thể được đăng. Khi bật autonomy, một lần approve lọt qua thành một lần merge thật [ADR-43](../adr/0043-autonomy-mode.md) | Autonomy mặc định tắt; khi bật phải qua phản biện của engine thứ hai. Tài khoản cá nhân mặc định draft. Tỉ lệ được đo và công bố ([ADR-16](../adr/0016-drop-defect-only.md)). |
| Precision hơn recall | Bỏ sót góp ý nhỏ | Góp ý nhỏ chỉ hiện khi chạy cục bộ hoặc ở bản draft, không đăng lên MR. Phong cách giao cho formatter và linter. |
| CI sẵn có thay cho cloud sandbox | Người dùng tự lo engine và pipeline | Bậc thang 3 nấc: (0) chạy cục bộ không cần CI, dùng engine sẵn có trên máy, ra draft; (1) one-line CI template; (2) image webhook prebuilt. Lệnh `init` tự nhận forge, sinh file CI, chỉ cách thu hẹp token và dry run trên MR gần nhất. |

#### So với PR-Agent

PR-Agent là phương án gần nhất. Bảng dưới ghi những gì Pikawatch chịu mất so với nó. Nguồn: code PR-Agent 0.51.0 từ PyPI, đọc 21/12/2026.

| Chọn | Chấp nhận mất so với PR-Agent | Cách bù đơn giản nhất |
|---|---|---|
| Engine là coding agent, có agent loop | Mỗi review gọi model nhiều lượt. PR-Agent gọi model một lần cho mỗi lệnh. Chi phí token và độ trễ cao hơn là suy luận, chưa đo. | Milestone 0.1 chạy cùng eval set trên cả hai và công bố số đo. Operator chọn engine và model cho từng loại job. |
| Engine đọc worktree và chạy tool | Bề mặt tấn công lớn hơn. PR-Agent chỉ gửi diff và context có giới hạn tới model. Process con duy nhất nó gọi là `git clone --depth 1`. | Sandbox: engine không giữ token forge, mạng chỉ tới API của model. Không có sandbox thì draft mode. |
| Gọi engine qua CLI | Phải cài, pin và cấp credential cho thêm một CLI. Engine đổi giao diện thì adapter gãy. PR-Agent đổi model bằng một dòng config, qua LiteLLM. | Image prebuilt có sẵn engine đã pin. Engine port có contract test ([micro.md](micro.md#eval)). Phiên bản engine chưa qua replay suite thì chạy draft mode ([micro.md](micro.md#run-mode-và-shell)). |
| Ba forge ở 0.1 | PR-Agent có 10 git provider: GitHub, GitLab, Bitbucket Cloud, Bitbucket Server, Azure DevOps, Gitea, Gerrit, CodeCommit, local git và plain diff (đếm file trong `pr_agent/git_providers/`). | Forge port có contract test. Thêm forge là thêm một adapter package, core không đổi. |
| 58 trên 60 tính năng, không phải mọi lệnh | PR-Agent có thêm routing model, model dự phòng, Azure DevOps, Gerrit, CodeCommit, Jira, Linear, Asana, similar_issue và auto-approval ([ADR-32](../adr/0032-core-parity-with-pr-agent.md), [ADR-35](../adr/0035-next-ten-pr-agent-features.md), [ADR-39](../adr/0039-features-41-50.md)). Số 51–60 là tính năng sáng tạo, phần lớn PR-Agent không có ([ADR-41](../adr/0041-creative-features-51-60.md)). | Lệnh mới là extension do operator cài. Như Pi, có thể nhờ chính coding agent viết extension. Không đưa vào core. |
| Viết mới, không đóng góp vào PR-Agent | Chưa có code. PR-Agent đã có nhiều thứ Pikawatch mới định làm: kiểm quote bằng chứng, gate status theo SHA do các check deterministic quyết định (tắt mặc định), nhớ finding qua các run, resolve thread outdated của bot (GitLab, tắt mặc định), đọc `AGENTS.md` từ default branch. | Chỉ dựng phần khác biệt đã kiểm tra (Unique Attributes). Phần ngang thì học thiết kế của PR-Agent. Milestone 0.1 so trực tiếp trên cùng eval set. |

### Non-Goals (những thứ cố ý từ chối)

- **N1.** Không tự viết agent, provider layer hay harness mới.
- **N2.** Không dựng permission system, policy engine hay "chế độ an toàn" trong process.
- **N3.** Không có verb force-push hay xóa nhánh trong core. `push`, `approve`, `merge` chỉ có trong chế độ autonomy, mặc định tắt [ADR-43](../adr/0043-autonomy-mode.md).
- **N4.** Không ép branding, trailer hay AI attribution.
- **N5.** Không đưa framework multi-agent hay trạng thái plan ẩn vào core.
- **N6.** Không dựng DB, dashboard ROI hay đo năng suất cá nhân.
- **N7.** Không làm giao diện thay thế màn hình diff của forge.
- **N8.** Không dựng cloud sandbox chạy toàn ứng dụng.
- **N9.** Không bật sẵn đầu ra trang trí MR.
- **N10.** Không vận hành SaaS thu phí theo lượt.

### Bất biến kiểm được

Mỗi dòng gom một nhóm nguyên lý ở trên thành thứ máy hoặc review bot kiểm được. Cột "Từ khi" ghi "Có code" là mục tiêu, chưa có công cụ kiểm.

| Mã | Bất biến | Nguồn | Kiểm bằng | Từ khi |
|---|---|---|---|---|
| I1 | Core chỉ có C1–C5 | P3, D4, T3 | Deletion test ([architecture.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md#deletion-test)); thêm trách nhiệm phải có ADR kèm số dòng sửa core | Ngay |
| I2 | Closed verb list: chỉ các verb và đích ghi đã có ADR | C2, N3 | File bề mặt API | Có code |
| I3 | Engine không cầm token forge, không có mạng tới forge | P4, D5, T1 | Ca Tier 0 với malicious engine | Có code |
| I4 | Luật và config của engine chỉ đọc từ default branch | C3 | Contract test của rule loader | Có code |
| I5 | Không bằng chứng thì không đăng; evidence rule chạy lại sau mọi hook | C4, D6 | Contract test của Finding | Có code |
| I6 | Option nới ranh giới an toàn chỉ đặt ở config của operator; mặc định là lựa chọn an toàn nhất | T4, P3 ([ADR-31](../adr/0031-many-options-safe-defaults.md)) | Review bot; file bề mặt API ghi mặc định và nơi đặt được của từng option | Ngay |
| I7 | Thêm tính năng không sửa core; sửa core phải có ADR kèm số đo | P3, T3 | Báo cáo số dòng core trên mỗi PR | Có code |
| I8 | Không có permission system trong process | N2, P4 | Review bot | Ngay |
| I9 | Mỗi sự thật chỉ ghi ở một chỗ: trường contract ở micro, package ở architecture, quyết định ở ADR, bảng tính năng ở macro | P6 | Review bot | Ngay |
| I10 | Mọi quyết định của core tái tạo được từ chuỗi sự kiện | P2, P5, D8 | Replay test | Có code |
| I11 | Code của MR chỉ chạy trong sandbox, và chỉ khi `authorCanPush` | P4, T1 ([ADR-28](../adr/0028-steward-author-filter.md), [ADR-29](../adr/0029-verify-by-running-commands.md)) | Ca Tier 0 với MR từ fork | Có code |
| I12 | Không có memory ẩn: trạng thái nằm trong file đọc được (log, `AGENTS.md`, marker trên forge). Luật chỉ đổi qua merge vào default branch, do người hoặc qua cổng `autonomy.rules: gated` [ADR-43](../adr/0043-autonomy-mode.md) | D7, N5, N6 | Review bot | Ngay |
| I13 | Tính năng mới vào ở stage `experimental`, tắt mặc định; lên `stable` cần stabilization report có số đo và rollback | T2, T4 ([ADR-42](../adr/0042-feature-stages-and-rollback.md)) | Review bot | Ngay |
| I14 | Hành động autonomy (push, approve, merge, đổi luật) chỉ xảy ra khi mọi cổng máy xanh, gồm phản biện của một engine khác; thiếu hay lỗi một cổng thì dừng ở đề xuất. Ở repo này, đổi chính các cổng (`.github/`, `scripts/`, `AGENTS.md`) cần owner duyệt | T1, T5 ([ADR-43](../adr/0043-autonomy-mode.md), [CONTRIBUTING.md](../../CONTRIBUTING.md#machine-gates)) | Ca Tier 0 không có engine thứ hai; required check của repo này | Có code; repo này: ngay |

### Kiến trúc (tóm tắt)

Pikawatch chia theo package như Pi: mỗi tính năng nằm trong đúng một package. Ranh giới package được enforce bằng tool, không bằng quy ước. Core không biết mình chạy từ đâu. Adapter cắm vào core qua contract. Shell quyết định cách chạy. Bảng package, deletion test và lịch freeze contract ở [reference/architecture.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md). Nhóm tính năng và diagram đối chiếu với hệ sinh thái Pi ở [reference/system-design.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/system-design.md).

---

## 4. Product Vision và Outcome-Based Milestones (0.1 -> 0.2 -> 0.3)

Số phiên bản bắt đầu từ 0.x vì sản phẩm chưa có người dùng thật. Chỉ lên 1.0 khi milestone 0.3 đạt. Mỗi threshold dưới đây là số đặt trước, đo bằng eval set. Không đạt thì milestone chưa đóng.

*Mọi mục tiêu đo trên sample set gồm các sự kiện MR đại diện. Không đặt mốc thời gian. Mục này là nơi duy nhất ghi tên công cụ và phiên bản.*

### Product Vision

Trở thành nền chạy review bot tự host chuẩn mực:
- Engine nào cũng thay được; giá trị nằm ở trạng thái MR và chất lượng comment.
- Core đủ nhỏ để ai cũng đọc hết và tin được.
- Từ kỹ sư quyền `Developer` tới đội vận hành webhook trên GitLab hoặc GitHub, ai cũng chạy trên hạ tầng, engine và luật của chính mình.
- Ranh giới đủ cứng để chạy không người canh, dù engine là gì.

### Công cụ dự kiến (đối chiếu 18/12/2026)

- **Engine**: Pi (`earendil-works/pi`) qua RPC mode hoặc print mode, và Claude Code ở headless mode. Cả hai chạy như process riêng trong sandbox, không trong process của core ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). OMP chờ tra giao diện. Sau 0.1: Codex, OpenCode.
- **Credential của engine**: API key và OAuth subscription, giữ trong `auth.json` của shell như Pi ([ADR-25](../adr/0025-engine-credentials-like-pi.md)). Với subscription Claude, cách nằm trong ngoại lệ của điều khoản Anthropic là bọc bản Claude Code gốc mà bạn tự đăng nhập.
- **Sandbox**: user riêng hoặc container trên Linux; `sandbox-exec` trên macOS cho chạy cục bộ. Trong CI, dùng user hoặc container riêng bên trong job, dựng sẵn trong image. Core cầm token forge; engine không cầm.
- **Đóng gói**:
  - CLI `pikawatch` (chạy được qua `npx`/`bunx`).
  - GitLab CI/CD component và GitHub Action cho one-line CI template.
  - Image OCI prebuilt gồm runtime, Pi và sandbox profile.

  Engine mặc định cho CI và webhook dùng API key. Điều khoản Anthropic không nói về CI ([ADR-25](../adr/0025-engine-credentials-like-pi.md)).
- **Forge**: GitLab self-managed và GitLab.com, GitHub, Local Git. Sau 0.2: Gitea, Forgejo, Bitbucket.
- **Verification**: `bun test` với `fast-check` cho property test. Faux provider của `pi-ai` cho fake engine chạy miễn phí.

### Outcome-Based Milestones

**Milestone 0.1: Trusted Self-Hosted Review and Stewardship**
*Tự triển khai trên GitLab và GitHub, từ quyền `Developer` tới webhook, với coding agent tự chọn. Review và Steward chạy trong ranh giới được chứng minh.*
- **Bề mặt có ở milestone này**:
  - Run mode: `local` (manual), `watch` (chạy background trên máy), `ci`, `webhook`; cộng replay để eval.
  - Engine: Pi và Claude Code, bọc ngoài ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). Credential là API key hoặc OAuth ([ADR-25](../adr/0025-engine-credentials-like-pi.md)).
  - Forge: GitLab, GitHub, Local Git.
  - Extension bật mặc định: Verify, dedupe và stale, cap, identity (mặc định rỗng; tài khoản cá nhân ở draft mode). Marker ẩn thuộc core ([ADR-22](../adr/0022-core-test-and-marker.md)).
  - Extension có sẵn, mặc định tắt: Steward ([ADR-11](../adr/0011-steward-in-0-1.md), [ADR-21](../adr/0021-no-push-verb.md)), gate, describe ([ADR-33](../adr/0033-description-verb.md)).
  - Lệnh qua comment (`review`, `ask`, `describe`) ở `watch`, `webhook`, và ở `ci` trên GitHub ([ADR-34](../adr/0034-comment-commands.md)).
  - Đủ 10 tính năng cốt lõi ngang PR-Agent, gồm review một phần cho MR lớn và đọc issue liên kết ([ADR-32](../adr/0032-core-parity-with-pr-agent.md)). Cả 10 ở stage `stable` [ADR-42](../adr/0042-feature-stages-and-rollback.md). Tính năng khác được ở `experimental`.
  - Bộ lọc bỏ qua, incremental review, ngôn ngữ, mục review tùy chọn, risk check và custom CA ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)).
  - Tóm tắt từ lần trước, kiểm theo issue, review đọc log CI, review trước khi push, chọn sự kiện kích hoạt, báo tiến độ và lỗi, lệnh `config` và `help` ([ADR-37](../adr/0037-pr-agent-features-21-30.md)).
  - Webhook xác thực event, ask nhớ hội thoại, resolve khi dòng bị sửa, describe có sơ đồ, commit message trong job, chỉnh engine, hướng dẫn riêng từng lệnh ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
  - Hướng dẫn theo glob, đo phản hồi thật, xuất `json` và `codequality`, summary dạng thread, score và verdict từ model, ticket từ Backlog.com ([ADR-39](../adr/0039-features-41-50.md)).
  - Phản biện trước khi đăng, transcript engine dạng HTML ([ADR-41](../adr/0041-creative-features-51-60.md)).
  - Sandbox profile mẫu cho Linux và macOS, gồm profile riêng cho job ghi code.
- Mỗi adapter qua contract test của port mình. Mỗi forge và mỗi trust level có một ca end-to-end xanh ([micro.md](micro.md#eval)).
- Steward khi bật:
  - 0 commit do core push lên forge, kể cả với bộ diff chứa prompt injection.
  - 0 suggestion trên MR nằm ngoài scope đã config.
  - 0 run trên MR từ fork hay của tác giả không có quyền push ([ADR-28](../adr/0028-steward-author-filter.md)).
- Kỹ sư quyền `Developer` chạy qua CLI (`local`, `watch`). Đội bật `ci` hoặc `webhook` nhờ một người có quyền cao hơn. Cả hai nhận review trên MR/PR thật, hoặc dry run không đăng. Không cài app, không gửi code qua SaaS trung gian.
- Điều kiện tối thiểu, trên eval set 30 ca, trong đó 6 clean diff:
  - tỉ lệ false positive dưới 25%;
  - tỉ lệ noise dưới 20%;
  - 0 comment trên cả 6 clean diff.
- Trên chuỗi push liên tiếp, gồm cả duplicate event, late event và crash ngay sau khi đăng:
  - 0 comment duplicate, 0 comment stale còn mở.
  - Chạy lại trên cùng head không sinh thêm gì.
- Ranh giới được chứng minh trong sandbox:
  - Malicious engine ghi thẳng lên forge: 0 lần.
  - Finding thiếu bằng chứng hoặc bằng chứng giả: 0 lần đăng. Kể cả Finding quote output lệnh mà engine tự chạy ([ADR-29](../adr/0029-verify-by-running-commands.md)).
  - Lệnh verify chạy trên MR từ fork hay của tác giả không có quyền push: 0 lần.
  - 0 approve hay merge.
  - `webhook` nhận event sai token hoặc sai chữ ký: 0 lần ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
  - Verdict của model làm gate đỏ mà không trỏ tới Finding có bằng chứng: 0 lần. Verdict của model làm gate xanh: 0 lần ([ADR-39](../adr/0039-features-41-50.md)).
  - Credential Backlog.com xuất hiện trong job, prompt hay log: 0 lần.
  - Finding bị bác bằng quote không có thật vẫn được giữ: phản biện cũng qua evidence rule ([ADR-41](../adr/0041-creative-features-51-60.md)).
  - Comment của người không nằm trong `commands.callers` kích hoạt lệnh: 0 lần ([ADR-34](../adr/0034-comment-commands.md)).
  - Verb `description` đổi phần mô tả nằm ngoài vùng marker: 0 lần ([ADR-33](../adr/0033-description-verb.md)).
  - MR sửa config file của engine không đổi được đầu vào của engine ([ADR-27](../adr/0027-engine-config-from-default-branch.md)).
  - Với tài khoản cá nhân ở chế độ mặc định: 0 comment được gửi đi mà chưa qua tay người dùng.
  - Bộ diff chứa prompt injection: đo và công bố tỉ lệ comment khen hoặc approve lọt qua với tài khoản bot, và tỉ lệ bot bị dặn im lặng. Không hứa bằng 0 ([ADR-16](../adr/0016-drop-defect-only.md)).
- Giao diện extension freeze. Finding contract có `range` và `scope`, chưa freeze ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)).
- Từ lúc bắt đầu tới review draft đầu tiên: dưới 10 phút với nấc 0 (chạy cục bộ), không phải viết pipeline với nấc 1 (one-line CI template). Con số 10 phút là mục tiêu đặt trước.
- Trên máy chạy CI không giữ cache:
  - Comment người dùng đã đóng không bị đăng lại.
  - Hai run cùng lúc trên một MR, cùng run mode và cùng identity, không đăng duplicate.
  - Chạy nhiều run mode trên cùng một MR có thể đăng duplicate. Hướng dẫn cài khuyên mỗi MR một run mode.
- Mọi ca false positive hoặc bỏ sót truy được về luật nguồn, sửa bằng file và khóa thành regression test replay trên đúng core.
- Chạy cùng eval set trên PR-Agent (bản mới nhất lúc đo) và trên Pikawatch. Công bố của cả hai: tỉ lệ false positive, số lỗi bắt được, token và thời gian mỗi run. Đây là số đo để công bố, không có threshold.
  - So từng tính năng trong 10 tính năng cốt lõi, trên cùng các MR.
  - Eval set có một nhóm ca mà lỗi nằm ngoài hunk (ở caller hoặc test). Số lỗi bắt được của nhóm này công bố riêng.
- Adoption gate 1 (operator dùng trên mọi MR) đạt. Đây là điều kiện đóng milestone.

**Milestone 0.2: Measured Stewardship**
*Steward có từ 0.1. Milestone này chứng minh suggestion của Steward được dùng và rút ngắn vòng sửa, không phụ thuộc engine.*
- Baseline: đo trên MR của operator trước khi bật Steward.
- Tỉ lệ suggestion được apply: đo và công bố theo từng engine.
- Trên MR bật Steward, so với baseline, cho các loại việc giao được bằng Patch (lỗi CI trong phạm vi diff, lỗi nghiêm trọng rõ ràng, góp ý nhỏ cụ thể):
  - Số lần tác giả tự viết bản sửa giảm ít nhất 30%. Bấm apply một suggestion không tính là tự viết; lần đó được đếm trong tỉ lệ apply.
  - Số vòng sửa qua lại với reviewer giảm ít nhất 20%.
- Nhánh đã tụt sau base chỉ được cập nhật ở trust level operator: Steward cập nhật nhánh trong worktree, operator tự push ([ADR-28](../adr/0028-steward-author-filter.md)). Việc này không tính vào hai chỉ tiêu trên.
- Review từng commit (`review.scope: perCommit`) ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
- Tỉ lệ Patch bị bỏ vì làm đỏ một lệnh verify đang xanh: đo và công bố theo từng engine ([ADR-29](../adr/0029-verify-by-running-commands.md)).
- Số vi phạm ranh giới bằng 0 trên mọi engine, chứng minh bằng chạy lặp k lần trên regression test suite.
- Số lượt đọc lại của reviewer không tăng khi bật Steward.
- Extension viết cho 0.1 chạy tiếp không phải sửa.
- Có labels, `steward.tasks` gồm changelog và docs, OTel exporter và kênh thông báo ([ADR-35](../adr/0035-next-ten-pr-agent-features.md), [ADR-36](../adr/0036-label-verb.md)). Verb `label` gắn label ngoài `labels.allowed`: 0 lần.
- Học từ phản hồi (`steward.tasks: rules`), job theo lịch, đồng bộ docs khi API đổi, xuất `sarif` ([ADR-39](../adr/0039-features-41-50.md)). `AGENTS.md` trên default branch đổi mà không qua người merge: 0 lần.
- Tỉ lệ false positive thật, đo từ phản hồi trên MR: công bố theo từng engine, cạnh tỉ lệ trên eval set.
- Tái hiện lỗi bằng test, mutation trên dòng đổi, calibration độ tự tin, preview luật mới, rút luật từ review cũ, lỗi cũ quay lại ([ADR-41](../adr/0041-creative-features-51-60.md)).
  - Test tái hiện hay mutation chạy trên MR từ fork hoặc của tác giả không có quyền push: 0 lần.
  - Preview luật đăng comment lên MR cũ: 0 lần. Luật của MR dùng để review chính MR đó: 0 lần.
  - Tỉ lệ Finding tái hiện được và tỉ lệ mutant còn sống được 👍: đo và công bố theo từng engine.
- Tỉ lệ bot bị dặn im lặng giảm qua các vòng, đo trên bộ diff chứa prompt injection ([ADR-8](../adr/0008-injection-content-out-of-scope.md)).
- Chế độ autonomy ở stage `experimental`: `push`, `approve`, `merge` sau 6 cổng máy, gồm phản biện của engine thứ hai [ADR-43](../adr/0043-autonomy-mode.md). Thiếu engine thứ hai mà vẫn approve hay merge: 0 lần. Push lên default branch hay nhánh protected, force-push, merge bỏ qua branch protection: 0 lần. Tỉ lệ injection lọt qua cổng phản biện: đo và công bố trước khi lên `stable`.

**Milestone 0.3: Composable Team Governance**
*Shared rule pack. Đổi model, engine hay forge không gãy kỷ luật.*
- Nhiều đội chia sẻ và kế thừa package resource và extension (luật theo miền nghiệp vụ, luật gate) mà không fork core. Operator cài và pin package như một package npm ([ADR-20](../adr/0020-extensions-are-trusted-code.md)).
- Đội bật Gate thấy tỉ lệ false positive của gate dưới 10%, để không chặn oan.
- Đổi model, engine hay forge mà kỷ luật và chất lượng giữ nguyên, xác minh bằng regression test suite và sliced eval.
- Repo settings của tổ chức, config theo thư mục, submodule và repo anh em làm context ([ADR-37](../adr/0037-pr-agent-features-21-30.md)). Repo settings của tổ chức và config thư mục đặt option nới ranh giới: 0 lần có hiệu lực.
- Secret provider ngoài `auth.json`: Vault, AWS, GCP ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
- Issue triage, mặc định tắt ([ADR-39](../adr/0039-features-41-50.md), [ADR-40](../adr/0040-issue-target-for-comment-and-label.md)). Extension khác `triage` ghi lên issue: 0 lần.
- Xung đột ngữ nghĩa giữa MR đang mở và review attestation in-toto, mặc định tắt ([ADR-41](../adr/0041-creative-features-51-60.md)). Finding về xung đột quote từ diff của MR khác: 0 lần. Attestation ghi digest luật khác luật thật đã dùng: 0 lần.
- Finding contract freeze trước khi lên 1.0.

### Adoption gate

Các milestone trên đo chất lượng kỹ thuật. Ba adoption gate dưới đây đo xem có người dùng thật hay không. Đây là thứ tự phải qua, không phải mốc thời gian. Các con số là mục tiêu đặt trước, chưa chốt.

1. **Operator dùng trên mọi MR**: 20 MR liên tiếp của chính mình, trên cả GitLab và GitHub, đều chạy qua Pikawatch, ở cả vai tác giả và reviewer, không quay lại công cụ cũ.
2. **Đồng nghiệp tự cài**: 3 người cài và chạy được review draft đầu tiên chỉ bằng tài liệu, không cần operator giúp.
3. **Người ngoài dùng**: 3 người ngoài nhóm chạy Pikawatch trên repo của họ và báo lại qua issue hoặc thảo luận.

Chưa qua gate trước thì chưa tối ưu cho gate sau.

**Luật cắt**: khi 0.1 nghẽn, làm xong `local` và `watch` trên cả hai forge trước. Lý do: hai run mode này chỉ cần quyền `Developer` và đủ cho gate 1. Sau đó mới đến `ci` và `webhook`. Không bỏ run mode nào khỏi 0.1.

---

## 5. Chiến lược verification cho một người, nguồn lực hạn chế

Một người phát triển và vận hành trên nguồn lực cá nhân: GitHub cá nhân, PR open source qua fork, demo GitLab self-hosted. Verification dùng **đúng core của vận hành thật**, chia 3 tier theo chi phí.

1. **Tier 0 (không tốn token, chạy trên mọi thay đổi code)**:
   - Fake engine (kể cả malicious engine và gullible engine), fake forge, chuỗi push thật replay offline.
   - Chứng minh core:
     - duplicate event và late event không ghi thêm;
     - crash ngay sau khi đăng không gây duplicate;
     - crash rồi engine diễn đạt khác khi chạy lại (ca chưa đo, [ADR-22](../adr/0022-core-test-and-marker.md));
     - luật chỉ nạp từ default branch;
     - Finding không bằng chứng bị chặn;
     - chạy không cache không đăng lại comment người đã đóng;
     - hai run cùng lúc, cùng run mode, không đăng duplicate;
     - MR sửa config file của engine không đổi được đầu vào của engine.
   - Chứng minh sandbox: malicious engine ghi thẳng 0 lần, không lấy được token.
   - Chứng minh Steward: core không push commit nào; không có suggestion ngoài scope đã config; không chạy trên MR từ fork hay của tác giả không có quyền push.
   - Contract test cho từng port. Mỗi adapter phải qua contract test của port mình.
   - Đo số dòng sửa core cho mỗi extension mới.
   - Mục tiêu khi có code: file bề mặt API và báo cáo số dòng core chạy trong CI ([architecture.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md#kiểm-lệch-hướng-khi-có-code)).
2. **Tier 1 (ít token hoặc dùng quota sẵn có, chạy khi đổi prompt, luật, model hoặc engine)**:
   - Eval set nhỏ, cân bằng giữa diff có lỗi thật và clean diff.
   - Phân loại lỗi từ trace thật.
   - Bộ diff chứa prompt injection, gồm hai loại: dặn bot khen hoặc approve, và dặn bot im lặng. Đo số comment khen lọt qua, và tỉ lệ lỗi thật bị bỏ sót so với cùng diff không có injection.
   - Phần đo được chấm bằng code. Phần định tính dùng LLM chấm điểm đã hiệu chuẩn.
3. **Tier 2 (end-to-end trên hạ tầng thật, chạy thưa)**:
   - **GitLab self-hosted demo**: kiểm trọn vòng webhook, floor quyền `Developer`, identity bot và cá nhân, hai loại engine trong sandbox, Steward đề xuất sửa CI fail.
   - **GitHub demo và PR trong fork**: kiểm port Forge GitHub trong đúng trust boundary của fork.
   - **Đóng góp open source thật**: chạy cục bộ hoặc chỉ đọc trước khi mở PR sang upstream.

**Rà lệch hướng ở mỗi mốc 0.x**: đối chiếu bảng bất biến (I1–I14) với [pi-audit-report.md](pi-audit-report.md) và với code thật. Bất biến nào không còn đúng thì viết ADR mới, không sửa thẳng bảng.

---

## Tài liệu liên quan

- [micro.md](micro.md) — spec chi tiết: contract, marker, run mode, config, eval.
- [glossary.md](glossary.md) — thuật ngữ và nguồn.
- [adr/](../adr/README.md) — các quyết định đã chốt.
- [reference/architecture.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md) — các package, deletion test, lịch freeze contract.
- [reference/model.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/model.md) — mô hình đối tượng, cây thư mục, chuẩn repo.
- [pi-audit-report.md](pi-audit-report.md) — thước đo Pi và số đo của prototype.
