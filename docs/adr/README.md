# ADR

Mỗi file là một quyết định lệch có chủ ý so với Pi. Dạng cố định: Context, Decision, Evidence, Consequences. Từ [ADR-42](0042-feature-stages-and-rollback.md) có thêm Rollback: tắt bằng gì, dấu hiệu cần tắt đo bằng gì, quay lui những gì đã ghi lên forge.

Luật: ADR chỉ thêm. Quyết định cũ bị thay thì viết ADR mới và trỏ về ADR cũ, không sửa nội dung cũ.

Ngày 21/12/2026, từ ngữ của mọi ADR được viết lại để giữ các thuật ngữ tiếng Anh thông dụng trong ngành, không đổi quyết định nào.

ADR 0001–0010 ghi thiết kế của prototype 0.0.1. Prototype này đã bị xóa khỏi working tree ngày 18/12/2026. Các ADR này được giữ làm lịch sử quyết định.

ADR 0011–0012 ghi quyết định từ phỏng vấn người dùng đầu tiên ngày 21/12/2026. ADR 0013–0019 ghi quyết định từ bản review macro cùng ngày. ADR 0020–0024 ghi quyết định từ lần review macro thứ hai. ADR 0025–0028 ghi quyết định từ lần review thứ ba. ADR 0029–0030 ghi các điểm vượt PR-Agent mà vẫn giữ tinh thần Pi. ADR 0031–0034 ghi core value nhiều option và 10 tính năng cốt lõi ngang PR-Agent. ADR 0035–0038 ghi thêm 28 tính năng của PR-Agent. ADR 0039–0040 ghi thêm 10 tính năng từ PR-Agent, GitLab Duo, Claude Code Action và Backlog.com. ADR 0041 ghi 10 tính năng sáng tạo. ADR 0042 ghi feature gate và mục Rollback. ADR 0043–0044 ghi chế độ autonomy của sản phẩm và quy trình swarm agent không cần người cho repo này. ADR 0045 ghi chỗ đứng của con người trong swarm, escalation và circuit breaker. ADR 0046 ghi nhận hai thay đổi nguyên lý D8 và P6 đã duyệt nhưng chưa có ADR. Mỗi ADR nói rõ nó thay ADR nào.

## Khi nào cần ADR

Ngưỡng này học từ khái niệm "substantial change" trong quy trình RFC của Rust (README của `rust-lang/rfcs`).

Bắt buộc có ADR mới khi:
- Đổi nội dung một mục có mã trong [macro.md](../strategy/macro.md): `C`, `P`, `D`, `T`, `N` hoặc `I`.
- Thêm trách nhiệm core, verb, đích ghi của verb, port, hoặc trường contract.
- Thêm option nới ranh giới an toàn, hoặc đổi giá trị mặc định của một option theo hướng kém an toàn hơn.
- Đổi luật của hai trust level, hoặc đổi lịch freeze contract.

Không cần ADR khi:
- Thêm extension hoặc adapter đã qua contract test của port.
- Thêm option có mặc định an toàn và không nới ranh giới ([ADR-31](0031-many-options-safe-defaults.md)).
- Đổi hoặc bỏ một tính năng đang ở stage `experimental` ([ADR-42](0042-feature-stages-and-rollback.md)). Bật mặc định hay đổi một tính năng `stable` thì vẫn theo ngưỡng ở trên.
- Sửa câu chữ mà không đổi nghĩa.

Chủ dự án vẫn có thể ghi một quyết định thành ADR dù chưa tới ngưỡng, như các ADR ghi tính năng.

## Danh sách

| ADR | Tên | Quyết định |
|---|---|---|
| [0001](0001-reconciler-in-core.md) | Core giữ trạng thái MR (reconciler) | giữ reconciler theo head trong core, gọn nhất có thể. |
| [0002](0002-forge-is-source-of-truth.md) | Forge là source of truth, file chỉ là cache | đọc lại comment của bot từ forge trước khi đăng. File chỉ để tăng tốc. |
| [0003](0003-no-trust-user-input.md) | Không chạy kiểu "tin người dùng" | luật chỉ nạp từ default branch. Engine luôn chạy trong sandbox không có token. Không thêm kiểm soát trong process… |
| [0004](0004-hidden-marker.md) | Marker ẩn trong comment, bật mặc định (hanh chốt 18/12/2026) | mỗi comment mang `<!-- pikawatch:<key> -->`. Marker bật mặc định và tắt được trong identity config. |
| [0005](0005-freeze-finding-contract.md) | Freeze Finding contract tối thiểu ở 0.1 (hanh chốt 18/12/2026) | ở 0.1 chỉ freeze `path`, `line`, `body`, `evidence`, `ext`. Mọi field khác vào `ext`. |
| [0006](0006-identity-in-settings.md) | Identity là tùy chọn có sẵn trong config (hanh chốt 18/12/2026) | `commentPrefix`, `commentFooter`, `commitTrailers`, `gitAuthor` có sẵn trong resource, mặc định rỗng. Phần implementation… |
| [0007](0007-gate-extension-with-status-verb.md) | Gate là extension có sẵn, mặc định tắt; core có verb `status` (hanh chốt 18/12/2026) | gate được đóng gói sẵn, bật bằng một dòng config, mặc định tắt. Core thêm verb `status`. |
| [0008](0008-injection-content-out-of-scope.md) | Injection ở mức nội dung nằm ngoài ranh giới bảo đảm; giới hạn thiệt hại bằng hai lớp như Pi (hanh chốt 18/12/2026) | không thêm cơ chế nào vào core. |
| [0009](0009-audit-log-open.md) | Việc còn mở: audit log | ghi JSONL append-only ở shell, đã che secret, giống cách Pi ghi session. Không đưa vào core. |
| [0010](0010-local-rules-bypass.md) | Thử luật local bằng cách bypass "luật chỉ từ default branch", chỉ ở run mode local | `pikawatch review --rules <file>` bọc forge reader, trả về file local thay cho file ở default branch. Shell chỉ cho flag này ở… |
| [0011](0011-steward-in-0-1.md) | Steward có từ 0.1; core có verb để push commit (hanh chốt 21/12/2026) | Steward có sẵn, mặc định tắt. `push` chỉ lên source branch của MR. Scope và file nhạy cảm do config quyết, mặc định an toàn. |
| [0012](0012-run-modes-and-agent-engines-in-0-1.md) | Bốn run mode, coding agent làm engine, hai loại credential ở 0.1 (hanh chốt 21/12/2026) | `local`, `watch`, `ci`, `webhook`; engine là coding agent trong worktree; API key và OAuth; ma trận là verification contract. |
| [0013](0013-config-is-data.md) | Config chỉ là data (hanh chốt 21/12/2026) | config giữ path, tên, threshold. Muốn hành vi khác thì thay extension. |
| [0014](0014-steward-suggests-by-default.md) | Steward mặc định chỉ tạo suggestion (hanh chốt 21/12/2026) | thay một phần ADR-11: Patch thành suggestion. Chỉ push khi CI của nhánh không nhận secret. |
| [0015](0015-two-trust-levels.md) | Hai trust level (hanh chốt 21/12/2026) | luật của shell suy từ "operator" (`local`, `watch`) và "external event" (`ci`, `webhook`). |
| [0016](0016-drop-defect-only.md) | Bỏ `defect-only` (hanh chốt 21/12/2026) | thay một phần ADR-8: danh sách cụm từ không phải lớp an toàn. |
| [0017](0017-contract-tests-per-port.md) | Contract test theo port (hanh chốt 21/12/2026) | thay ma trận tổ hợp của ADR-12 bằng test suite cho từng port. |
| [0018](0018-closed-verb-list.md) | Closed verb list (hanh chốt 21/12/2026) | `comment`, `resolve`, `status`, `push`. Thêm verb phải có ADR và số đo. |
| [0019](0019-wider-finding-freeze-before-1-0.md) | Mở rộng Finding, freeze trước 1.0 (hanh chốt 21/12/2026) | thay ADR-5: thêm `range`, `scope`, evidence từ file ở head. |
| [0020](0020-extensions-are-trusted-code.md) | Extension là code được tin như bản cài (hanh chốt 21/12/2026) | chỉ operator cài, không nạp từ repo đang được review. Verb list không phải security boundary. Token scope do operator chọn. |
| [0021](0021-no-push-verb.md) | Bỏ verb `push` khỏi core (hanh chốt 21/12/2026) | thay ADR-14 và phần `push` của ADR-11, ADR-18: còn 3 verb. Patch là suggestion trên forge, hoặc được apply trên máy operator. |
| [0022](0022-core-test-and-marker.md) | Marker thuộc core; core test giữ 3 invariant (hanh chốt 21/12/2026) | dedupe và đánh dấu stale là hook mặc định. Core không lớn thêm. |
| [0023](0023-evidence-rule-scope.md) | Evidence rule nói đúng scope (hanh chốt 21/12/2026) | bổ sung ADR-19: chặn quote không có thật, không chặn nhận định sai. Finding cấp MR lấy quote từ diff. |
| [0024](0024-ci-mode-boundary.md) | Ranh giới của run mode `ci` (hanh chốt 21/12/2026) | ai push được source branch thì điều khiển được pipeline. Luật của shell ở `ci` chỉ chặn nội dung diff. MR author không được tin thì dùng `webhook`. |
| [0025](0025-engine-credentials-like-pi.md) | Credential của engine giữ như Pi (hanh chốt 21/12/2026) | thay hệ quả "[chưa tra]" của ADR-12: shell giữ API key và OAuth, kể cả subscription Claude, trong `auth.json`. Rủi ro với điều khoản Anthropic được ghi rõ. |
| [0026](0026-wrap-existing-coding-agents.md) | Bọc coding agent có sẵn (hanh chốt 21/12/2026) | bỏ Native Engine tự dựng. Dùng Pi qua RPC hoặc print, Claude Code headless, chạy ngoài process của core. |
| [0027](0027-engine-config-from-default-branch.md) | File config của engine lấy từ default branch (hanh chốt 21/12/2026) | trước khi dispatch job, shell thay file config của engine trong worktree bằng bản ở default branch. |
| [0028](0028-steward-author-filter.md) | Steward lọc theo MR author (hanh chốt 21/12/2026) | Steward chỉ chạy trên MR của author có quyền push, bỏ MR từ fork. Patch nằm ngoài evidence rule. Cập nhật nhánh tụt sau chỉ làm ở mức operator. |
| [0029](0029-verify-by-running-commands.md) | Verify bằng lệnh chạy trong sandbox (hanh chốt 21/12/2026) | Shell chạy `verify.commands` trên MR của tác giả có quyền push, trong sandbox không secret. Finding được quote output do shell ghi. Patch làm đỏ lệnh đang xanh thì bị bỏ. |
| [0030](0030-engine-session-in-log.md) | Log ghi session của engine (hanh chốt 21/12/2026) | Port Engine trả tham chiếu session. Operator mở lại session bằng lệnh của engine. Ở `ci` và `webhook`, giữ session mặc định tắt. |
| [0031](0031-many-options-safe-defaults.md) | Nhiều option, mặc định an toàn (hanh chốt 21/12/2026) | thay ADR-13: hành vi có nhiều cách hợp lý thì thành option. Evidence rule, verb list, sandbox, luật từ default branch không thành option nếu không có ADR. |
| [0032](0032-core-parity-with-pr-agent.md) | Ngang PR-Agent ở 10 tính năng cốt lõi (hanh chốt 21/12/2026) | 10 tính năng phải có ở 0.1. MR lớn được review một phần. Forge reader đọc issue liên kết. |
| [0033](0033-description-verb.md) | Verb `description` cho Describe (hanh chốt 21/12/2026) | verb thứ 4: ghi vùng có marker trong mô tả MR. Extension `describe` mặc định tắt. |
| [0034](0034-comment-commands.md) | Lệnh qua comment (hanh chốt 21/12/2026) | `review`, `ask`, `describe` qua comment. `commands.callers` mặc định người có quyền push. |
| [0035](0035-next-ten-pr-agent-features.md) | Thêm 9 tính năng của PR-Agent (hanh chốt 21/12/2026) | 0.1: bộ lọc bỏ qua, incremental review, ngôn ngữ, mục review, risk check, custom CA. 0.2: labels, changelog và docs qua Steward, observability. Không làm routing model. |
| [0036](0036-label-verb.md) | Verb `label` (hanh chốt 21/12/2026) | verb thứ 5, chỉ gắn label trong `labels.allowed`, chỉ gỡ label của chính nó. Extension mặc định tắt. |
| [0037](0037-pr-agent-features-21-30.md) | Thêm 10 tính năng của PR-Agent, số 21–30 (hanh chốt 21/12/2026) | 0.1: tóm tắt từ lần trước, kiểm theo issue, review đọc log CI, review trước khi push, chọn sự kiện, báo tiến độ và lỗi, lệnh `config` và `help`. 0.3: repo settings của tổ chức, config theo thư mục, submodule và repo anh em. |
| [0038](0038-pr-agent-features-31-40.md) | Thêm 9 tính năng của PR-Agent, số 31–40 (hanh chốt 21/12/2026) | `webhook` phải xác thực event. 0.1: ask nhớ hội thoại, resolve khi dòng bị sửa, describe có sơ đồ, commit message, chỉnh engine, hướng dẫn từng lệnh. 0.2: review từng commit. 0.3: secret provider. |
| [0039](0039-features-41-50.md) | Thêm 10 tính năng, số 41–50 (hanh chốt 21/12/2026) | 0.1: hướng dẫn theo glob, đo phản hồi thật, xuất `json` và `codequality`, summary dạng thread, score và verdict từ model, ticket từ Backlog.com. 0.2: học từ phản hồi qua Patch `AGENTS.md`, job theo lịch, đồng bộ docs, `sarif`. 0.3: issue triage. |
| [0040](0040-issue-target-for-comment-and-label.md) | Verb `comment` và `label` chạm được issue, chỉ cho extension `triage` (hanh chốt 21/12/2026) | Không thêm verb. Đích `issue` mặc định tắt, chỉ bật ở config của operator. |
| [0041](0041-creative-features-51-60.md) | Thêm 10 tính năng sáng tạo, số 51–60 (hanh chốt 21/12/2026) | 0.1: phản biện trước khi đăng, transcript HTML. 0.2: tái hiện lỗi bằng test, mutation, calibration, preview luật, rút luật từ review cũ, lỗi cũ quay lại. 0.3: xung đột giữa MR, attestation in-toto. |
| [0042](0042-feature-stages-and-rollback.md) | Feature gate và mục Rollback trong ADR (hanh chốt 21/12/2026) | Tính năng mới vào ở `experimental`, tắt mặc định; lên `stable` cần stabilization report. ADR mới có mục Rollback. |
| [0043](0043-autonomy-mode.md) | Chế độ autonomy: tự push, approve, merge sau các cổng máy (hanh chốt 21/12/2026) | `autonomy.level`, mặc định `off`, chỉ ở config operator. Ba verb mới chạy sau 6 cổng, gồm phản biện của engine thứ hai; fail closed. Đổi T5, N3, I12, thêm I14. |
| [0044](0044-autonomous-repo-process.md) | Repo này do swarm agent phát triển, không cần người duyệt (hanh chốt 21/12/2026) | Trailer nguồn gốc thay DCO cho agent. Bốn cổng máy: `docs-check`, review agent, engine thứ hai, auto-merge. Mục có mã sửa được khi hai engine cùng đồng ý. |
| [0045](0045-swarm-human-role-and-escalation.md) | Chỗ đứng của con người trong swarm (hanh chốt 21/12/2026) | File cổng cần owner duyệt qua `CODEOWNERS`. Agent dùng GitHub App riêng. Escalation bằng issue có mức độ, tự nâng mức. Circuit breaker theo số revert. `AGENTS.md` là bản đồ ngắn, kế hoạch trong `docs/plans/`, agent dọn rác định kỳ. |
| [0046](0046-record-d8-and-p6.md) | Ghi nhận D8 thu hẹp và P6 mới (hanh chốt 21/12/2026) | D8 chỉ cam kết phần core ghi được; phần engine ghi theo mức engine báo. P6 đến từ R16 của bản audit Pi. Không đổi nội dung macro. |

Thước đo Pi (R1–R9) và quote nguồn ở [`../strategy/pi-audit-report.md`](../strategy/pi-audit-report.md) mục 1.
