# Micro: spec và chi tiết

> **Spec cho 0.1.** Repo không có code. Mọi hành vi mô tả ở đây là thiết kế.

*Tách từ `macro.md`. Macro giữ chiến lược. File này giữ chi tiết implementation. Đây là nơi duy nhất ghi field của các contract. Tài liệu khác link về đây.*

## Contract

- **Finding contract** (đã freeze ở phiên bản v1; `schema/finding.json` của repo code có `$id` kết bằng `/finding/v1`, [ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)): `{ path, range: { start, end }, scope: line | file | mr, body, evidence, ext? }`.
  - Evidence so trên nội dung dòng, bỏ ký tự đầu `+`, `-`, khoảng trắng của diff, để quote nhiều dòng khớp được.
  - `evidence` là quote nguyên văn có trong diff, trong một file ở head của MR, trong output của một lệnh verify do shell ghi ([ADR-29](../adr/0029-verify-by-running-commands.md)), hoặc trong log và artifact CI mà shell giữ ([ADR-37](../adr/0037-pr-agent-features-21-30.md)). Khi quote lấy từ output lệnh hay log CI, comment hiện nguồn.
  - Với `scope: mr`, `evidence` phải có trong diff, và `path` là file chứa quote đó ([ADR-23](../adr/0023-evidence-rule-scope.md)).
  - Evidence rule chặn quote không có thật. Nó không chặn nhận định sai.
  - `ext` chứa severity, rule ID, fingerprint… Core không đọc `ext`.
- **Job**: `{ mr: { repo, mr, head, base }, diff, commits, rules, ciLog?, verify? }`. `commits` là sha và message của MR, giới hạn bằng `review.commitMessages`; đầu vào không được tin ([ADR-38](../adr/0038-pr-agent-features-31-40.md)). `ciLog` có ở job Steward, và ở job review khi pipeline trên head đã xong ([ADR-37](../adr/0037-pr-agent-features-21-30.md)). `ciArtifacts` là các file trong `ci.artifacts`. `verify` là output các lệnh verify do shell ghi: `{ name, exitCode, output }[]`. Job không kèm token.
- **Kết quả của engine**: `{ findings | patch, session? }`. `session` là id hoặc path của session, khi engine có ([ADR-30](../adr/0030-engine-session-in-log.md)).
- **Engine**: là hàm `(job) => EngineResult`. Prompt, output schema và sandbox nằm trong adapter, không vào `Job`.
- **Plan** (đầu ra sau extension): `{ post: Finding[], resolve: key[], status?: { state, text }, replies?: { thread, body }[], description?: string }`. `replies` là câu trả lời của `ask`. `replies` và `description` không phải Finding, nên evidence rule không áp cho chúng.
- **Comment tóm tắt run và comment báo lỗi**: do shell ghi qua cùng `ForgeWriter`, key cố định `summary` và `failure`, không vào `Plan`. Chỉ ghi khi có Finding mới, còn mở, đã sửa, quay lại, hoặc file chưa review. Diff sạch thì 0 comment.
- **Hook**: `afterEngine(findings, ctx)` và `beforePublish(plan, ctx)`. `ctx` gồm event, diff, luật, comment đã đăng và resource. Evidence rule chạy lại sau `beforePublish`.
- **Forge writer**: `comment`, `resolve`, `status`, `description`, `label`, và khi bật autonomy thêm `push`, `approve`, `merge` ([ADR-43](../adr/0043-autonomy-mode.md)). Đây là closed verb list ([ADR-18](../adr/0018-closed-verb-list.md), [ADR-21](../adr/0021-no-push-verb.md), [ADR-33](../adr/0033-description-verb.md), [ADR-36](../adr/0036-label-verb.md)).
  - `comment` và `label` có đích `mr` hoặc `issue`. Chỉ extension `triage` dùng được đích `issue`, và chỉ khi `triage.enabled` đặt ở config của operator. Từ 0.3 ([ADR-40](../adr/0040-issue-target-for-comment-and-label.md)).
  - `label` chỉ gắn label trong `labels.allowed` (config của operator) và chỉ gỡ label do chính nó gắn. Ở draft mode, label đề xuất vào draft comment.
  - `description` chỉ ghi vùng có marker trong mô tả MR. Phần tác giả viết ngoài vùng đó không đổi. Ở draft mode, nó thành draft comment chứa nội dung đề xuất.
  - Token chỉ nằm trong process của core. Hook chạy trong cùng process nên có quyền ngang core.
  - Verb list ràng buộc extension tử tế. Nó không phải security boundary ([ADR-20](../adr/0020-extensions-are-trusted-code.md)).
- **Patch**: đầu ra của job Steward. Core không push Patch ([ADR-21](../adr/0021-no-push-verb.md)) và không đọc nội dung Patch. Cách giao Patch tùy trust level:
  - External event: phần Patch nằm trong vùng diff mà forge cho comment thì thành suggestion. Phần còn lại thành comment chứa patch, kèm lệnh `git apply`.
  - Operator: shell apply Patch vào worktree trên máy, nhánh `pikawatch/<mr>`. Operator xem rồi tự push bằng git.
- **Forge reader**:
  - `headOf`, `diff`, `defaultBranchFile`.
  - `mergeRequest`, `comments`, `checks`, `isProtected` (bổ sung cho 0.1). `ownComments` trả danh sách `Published`. Verb `push` nhận thêm `openMr` cho MR revert mà [ADR-43](../adr/0043-autonomy-mode.md) đã cho phép; không thêm verb nào.
  - `ownComments`: dựa vào marker, đọc lại mọi comment bot đã đăng, kể cả comment người dùng đã resolve. Chỉ comment do chính tài khoản của token viết mới được tính.
  - `ciLog`, `ciArtifacts`: log và artifact của pipeline gần nhất trên head. Dùng cho Steward và review ([ADR-37](../adr/0037-pr-agent-features-21-30.md)).
  - `orgSettings`: config và `AGENTS.md` của `orgSettingsRepo`, từ default branch. Có từ 0.3 ([ADR-37](../adr/0037-pr-agent-features-21-30.md)).
  - `assignedMrs`: các MR được giao cho operator. Dùng cho `watch`.
  - `linkedIssues`: các issue mà MR đóng hoặc liên kết, theo API của GitLab và GitHub. Nội dung issue là đầu vào không được tin ([ADR-32](../adr/0032-core-parity-with-pr-agent.md)).
  - `feedback`: reaction, reply và trạng thái resolve trên comment của bot. Dùng để đo phản hồi thật ([ADR-39](../adr/0039-features-41-50.md)).
  - `openMrs`: các MR đang mở của repo. Dùng cho job theo lịch, từ 0.2.
  - `newIssues`: issue mới hoặc vừa sửa từ lần quét trước. Dùng cho `triage`, từ 0.3.
  - `canPush(user)`: một user có quyền push vào repo không. Dùng cho `commands.callers: push` ([ADR-34](../adr/0034-comment-commands.md)).
  - `authorCanPush`: MR author có quyền push vào repo và MR không từ fork. Dùng cho Steward ([ADR-28](../adr/0028-steward-author-filter.md)) và lệnh verify ([ADR-29](../adr/0029-verify-by-running-commands.md)).
- **Capability của forge**: mỗi adapter khai báo `{ draft, suggestion, status, description, label, threadSummary, issue, push, approve, autoMerge }`. Shell chọn cách đăng theo khai báo này.
  - Thiếu `draft` thì không có draft mode, và shell báo một dòng.
  - Thiếu `suggestion` thì Patch thành comment kèm diff.
- **Rule loader**: gộp luật theo thứ tự: shared rule pack → `AGENTS.md` của repo settings tổ chức (từ 0.3) → `AGENTS.md` ở gốc (hoặc `rulesPath`) → `AGENTS.md` trong thư mục của file. Khi luật mâu thuẫn, file gần hơn thắng. Mọi file đều đọc từ default branch qua `defaultBranchFile`.
- **Marker ẩn**: `<!-- pikawatch:<key> -->` ở cuối mỗi comment. Key là 16 ký tự đầu của sha256(path, khoảng dòng, nội dung).
  - Cạnh marker có thêm `<!-- pikawatch-data:<base64url JSON> -->` chứa head, vị trí và quote (`{ v: 1, k, h, p, s, e, c, q }`). Lý do: `ci` không giữ cache, nên thiếu quote thì không tìm được comment stale, và không nhận ra Finding được diễn đạt lại sau crash. `identity.marker: false` tắt cả hai.
  - Marker thuộc reconciler trong core ([ADR-22](../adr/0022-core-test-and-marker.md)).
  - Marker bật mặc định. Tắt bằng `Deps.marker = false`, lấy từ config identity. Khi tắt, chấp nhận rủi ro duplicate sau crash.
  - Chỉ tắt được ở trust level operator ([ADR-15](../adr/0015-two-trust-levels.md)).

## Run mode và shell

- **Run mode** (`app/run-mode`): `local | watch | ci | webhook`. Shell nhận ra run mode từ biến môi trường của CI và từ lệnh khởi động. `watch` chạy background trên máy operator và theo dõi `assignedMrs` ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).
- **Trust level** ([ADR-15](../adr/0015-two-trust-levels.md)). Mọi luật của shell suy ra từ đây:

  | | Operator (`local`, `watch`) | External event (`ci`, `webhook`) |
  |---|---|---|
  | `--rules` | cho | từ chối, thoát lỗi |
  | Tắt marker | cho | không |
  | Credential trong template | API key hoặc OAuth | API key |
  | Không có sandbox | đăng draft | đăng draft |
  | Tài khoản cá nhân | mặc định draft | mặc định draft |
  | Patch của Steward | apply vào worktree trên máy | suggestion trên forge |

  Ở `ci`, cột bên phải chỉ chặn nội dung diff. Ai push được vào source branch thì sửa được pipeline, nên bỏ qua được các luật này ([ADR-24](../adr/0024-ci-mode-boundary.md)).

- **Quyền trên forge theo run mode** (tra ngày 21/12/2026):
  - `local`, `watch`: token cá nhân với quyền `Developer` là đủ.
  - `ci` trên GitLab: cần người có quyền `Maintainer` thêm biến CI/CD chứa token và credential. `Developer` không quản lý được biến CI/CD ([GitLab Docs](https://docs.gitlab.com/user/permissions/), [issue 421795](https://gitlab.com/gitlab-org/gitlab/-/issues/421795)). Danh sách endpoint mà `CI_JOB_TOKEN` gọi được không có endpoint tạo note trên MR ([GitLab Docs](https://docs.gitlab.com/ci/jobs/fine_grained_permissions/)).
  - `ci` trên GitHub: bảng role hiện tại cho quyền `Write` tạo secret của Actions ([GitHub Docs](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)). Tài liệu cũ hơn ghi cần quyền admin, nên phải thử lại trên tài khoản thật.
  - `webhook`: GitLab cần `Maintainer` để tạo webhook của project (bảng quyền bản 16.4, [archives.docs.gitlab.com](https://archives.docs.gitlab.com/16.4/ee/user/permissions.html)). GitHub cần quyền `Admin` (bảng role của GitHub Enterprise Server 3.23, [docs.github.com](https://docs.github.com/enterprise-server@3.23/articles/repository-permission-levels-for-an-organization)). Cả hai cần đối chiếu với bản hiện hành.
- **Token của core** ([ADR-20](../adr/0020-extensions-are-trusted-code.md)): scope do operator chọn.
  - Core cần quyền comment, resolve thread và set status.
  - `watch` cần đọc các MR được giao trên mọi project được theo dõi.
  - Cách thu hẹp scope: project access token trên GitLab; fine-grained personal token trên GitLab (chính thức từ 19.2) và GitHub.
- **Nạp extension** ([ADR-20](../adr/0020-extensions-are-trusted-code.md)): chỉ nạp từ config global của operator, có pin phiên bản. File config trong repo chỉ chọn và chỉnh extension đã cài. Nó không khai báo được package mới.
- **Credential của engine** ([ADR-25](../adr/0025-engine-credentials-like-pi.md)): API key hoặc OAuth subscription, kể cả subscription Claude. Shell giữ chúng trong `auth.json` như Pi. Shell đưa credential của model vào sandbox của engine. Token forge không vào sandbox.
  - Tài liệu cài đặt trích nguyên văn điều khoản Anthropic: bên thứ ba không được lưu credential Claude.ai. Ngoại lệ là bản Claude Code gốc mà người dùng tự đăng nhập. Người dùng tự đọc điều khoản của hãng.
- **File config của engine** ([ADR-27](../adr/0027-engine-config-from-default-branch.md)): trước khi dispatch job, shell thay các path mà engine adapter khai báo trong worktree bằng bản ở default branch. Đó là cùng commit mà rule loader đọc. Path nào không có ở default branch thì bị xóa. Thay đổi của MR trên các file đó vẫn nằm trong diff.
  - Pi: `AGENTS.md`, `AGENTS.override.md`, `CLAUDE.md`, `.pi/`, `.agents/`.
  - Claude Code: danh sách mà Claude Code Action dùng (`.claude/`, `.mcp.json`, `.claude.json`, `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` và vài file khác).
- **Gọi engine** ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)): engine chạy như một process riêng trong sandbox. Pi chạy qua `pi --mode rpc` hoặc print mode. Claude Code chạy ở headless mode. Sandbox profile không mang config engine riêng của người dùng vào, trừ khi operator chọn.
- **Lệnh verify** ([ADR-29](../adr/0029-verify-by-running-commands.md)): `verify.commands` là danh sách `{ name, run }` trong config repo, đọc từ default branch. Mặc định rỗng.
  - Chỉ chạy khi `authorCanPush` đúng. Shell chạy trên head của MR, trước khi dispatch job review.
  - Sandbox profile riêng: không secret, không token forge, mặc định không mạng. Operator thêm host nếu lệnh cần, ví dụ package registry.
  - Shell che secret trong output, giữ output ngoài tầm với của engine, rồi đưa vào `Job.verify`.
- **Custom CA** ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)): `tls.caFile` ở config của operator. Shell đặt `NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE` và `GIT_SSL_CAINFO` cho chính nó, forge adapter và sandbox của engine.
- **Bộ lọc bỏ qua** ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)): `ignore.titles`, `ignore.sourceBranches`, `ignore.targetBranches` (regex), `ignore.labels`, `ignore.authors`, `ignore.repos`, `ignore.paths` (glob). `ignore.bots` mặc định `true`.
  - Áp cho sự kiện tự động. Lệnh qua comment từ người được phép vẫn chạy.
  - File khớp `ignore.paths` bị bỏ khỏi diff trước khi dispatch job.
- **Sự kiện kích hoạt** ([ADR-37](../adr/0037-pr-agent-features-21-30.md)): `triggers.events: [opened, reopened, readyForReview, push]`, mặc định cả bốn. `triggers.drafts` mặc định `false`. `triggers.skipBaseMerge` và `triggers.skipBotCommits` mặc định `true`. Lệnh qua comment vẫn chạy trên MR draft.
- **Review trước khi push** ([ADR-37](../adr/0037-pr-agent-features-21-30.md)): `pikawatch review --diff <file|->` và `pikawatch review --worktree`. Không cần forge token, in ra terminal, không đăng. Luật đọc từ ref default branch trên máy (ví dụ `origin/HEAD`). Trust level operator. Mẫu pre-push hook nằm trong `dist/`.
- **Xuất kết quả máy đọc** ([ADR-39](../adr/0039-features-41-50.md)): `--format text | json | codequality`, mặc định `text`. `json` là danh sách Finding đã qua evidence rule. `codequality` theo định dạng Code Quality của GitLab (`check_name`, `fingerprint`, `severity`), để Finding hiện trong widget của MR. Ở `ci`, file là artifact của job. `sarif` có từ 0.2.
- **Job theo lịch** (từ 0.2, ([ADR-39](../adr/0039-features-41-50.md))): `schedules: [{ cron, task }]`, mặc định rỗng. `task: remind | health`. `remind` comment nhắc trên MR mở quá `remind.after` mà chưa ai review. `health` gửi báo cáo repo qua `notify.channels`. Ở `ci`: scheduled pipeline của GitLab (`CI_PIPELINE_SOURCE` là `schedule`) hoặc `schedule` của GitHub Actions.
- **Nguồn ticket** ([ADR-39](../adr/0039-features-41-50.md)): `tickets.sources: [forge, backlog]`, mặc định `[forge]`. `forge` là `linkedIssues`.
  - `backlog`: Backlog.com (Nulab). Option `tickets.backlog.host` (ví dụ `xxx.backlog.com`, `xxx.backlog.jp`, `xxx.backlogtool.com`) và `tickets.backlog.projects` (project key).
  - Shell tìm key dạng `PROJ-123` trong tiêu đề, mô tả, tên nhánh và commit message, rồi gọi API v2 đọc issue và comment.
  - Credential là API key (header `Backlog-API-Key`) hoặc OAuth2 access token, nằm trong `auth.json` hoặc `secrets.provider`. Engine không giữ credential này. Nội dung ticket là đầu vào không được tin.
  - Interface chung: `ticket(key) → { title, body, status, comments }`. Jira, Linear, Asana thêm được theo interface này.
- **Báo tiến độ và lỗi** ([ADR-37](../adr/0037-pr-agent-features-21-30.md)): `report.progress` (mặc định `true`) set status `pending`, context `pikawatch/run`. `report.failure: comment | none`, mặc định `comment`, lý do lấy từ danh sách cố định: timeout, engine lỗi, forge giới hạn, MR quá lớn. `report.errorDetails` mặc định `false`, chỉ đặt ở config của operator.
- **Context ngoài repo** (từ 0.3, [ADR-37](../adr/0037-pr-agent-features-21-30.md)): `context.submodules` mặc định `false`. `context.repos` là allowlist ở config operator. Shell clone bằng token của nó vào sandbox, chỉ đọc. Diff đổi con trỏ submodule được mở rộng thành diff giữa hai commit.
- **Webhook** ([ADR-38](../adr/0038-pr-agent-features-31-40.md)): từ chối request không qua xác thực. GitLab: so `X-Gitlab-Token` theo thời gian hằng. GitHub: HMAC SHA-256 ở `X-Hub-Signature-256`. Thiếu secret thì không khởi động. Body giới hạn bằng `webhook.maxBodyBytes`. Event chỉ cho biết MR nào cần xem; head và trạng thái đọc lại từ forge.
- **Chỉnh engine** ([ADR-38](../adr/0038-pr-agent-features-31-40.md)): `engine.thinking`, `engine.timeout`, `engine.args`. Adapter truyền xuống cờ tương ứng của engine.
- **Secret provider** (từ 0.3, [ADR-38](../adr/0038-pr-agent-features-31-40.md)): `secrets.provider: file | env | vault | aws | gcp`, mặc định `file`. Chỉ đặt ở config của operator.
- **Phiên bản engine**: adapter đọc phiên bản engine khi khởi động. Nếu phiên bản chưa qua replay suite, shell báo một dòng và chạy ở draft mode. Image cho `ci` và `webhook` pin phiên bản.
- **Thử luật trên máy**: `--rules <file>` bọc forge reader để `defaultBranchFile` trả về file trên máy. Không sửa core.
- **Tuần tự theo MR**:
  - `webhook` queue các run theo key `repo#mr` trong process.
  - Template GitLab CI dùng `resource_group`. Template GitHub Actions dùng `concurrency` theo số PR.
  - Queue chỉ có trong một run mode. Chạy nhiều run mode trên cùng một MR có thể đăng duplicate. Vì vậy hướng dẫn cài khuyên mỗi MR chỉ dùng một run mode.
- **MR lớn** ([ADR-32](../adr/0032-core-parity-with-pr-agent.md)): job nhận danh sách file và diff từng file; engine tự đọc phần cần. `settings.maxDiffLines` chỉ để chặn chi phí.
  - `settings.largeMr: partial | skip`, mặc định `partial`.
  - `partial`: shell đưa diff theo thứ tự tới threshold. Comment tóm tắt run ghi rõ file nào chưa review.
  - `skip`: không review, shell báo một dòng "MR quá lớn để review tự động".
- **Retry** ([ADR-38](../adr/0038-pr-agent-features-31-40.md)): lỗi model (429, 5xx) dùng retry của engine nếu có; nếu không, shell chạy lại job theo `engine.retries` và chờ theo `Retry-After` khi engine báo. Forge không có retry: forge lỗi hoặc dính rate limit thì shell báo lỗi rõ và thoát với mã khác 0 để CI hiện đỏ. Run sau nhận ra phần đã đăng qua marker. Nếu engine chạy lại và diễn đạt khác thì có thể duplicate. Ca này chưa đo ([ADR-22](../adr/0022-core-test-and-marker.md)).
- **Máy CI không giữ cache**: reconciler đọc lại từ forge cả những comment bot đã đăng mà người dùng đã resolve. Nhờ vậy nó không đăng lại thứ người dùng đã gạt đi.
- **Secret scan trước job**: tùy chọn. Shell gọi công cụ quét có sẵn (ví dụ gitleaks) trên diff. Thấy secret thì không dispatch job.
- **Chi phí**: engine in số token ra stderr dạng JSON một dòng. Shell ghi số này vào log. `pikawatch doctor` cộng tổng.
- **Transcript engine** ([ADR-41](../adr/0041-creative-features-51-60.md)): `session.export: none | html`. Mặc định `html` ở `local` và `watch` (file cạnh log), `none` ở `ci` và `webhook` (khi bật thì thành artifact, Finding có link). Adapter dùng lệnh xuất của engine, ví dụ `pi --export <session> [output]`. Engine không có lệnh xuất thì chỉ có JSONL. Shell che secret trước khi giữ file.
- **Attestation** (từ 0.3, [ADR-41](../adr/0041-creative-features-51-60.md)): `attest.enabled`, mặc định `false`, chỉ đặt ở config của operator. Shell ghi in-toto Statement: subject là head commit (digest `gitCommit`), predicate Simple Verification Result (`https://in-toto.io/attestation/svr/v0.2`), `verifier.policies` gồm digest sha256 của bộ luật đã gộp và config đang có hiệu lực, kèm engine và phiên bản. Attestation nói head đã được review với bộ luật đó, không nói head không có lỗi.
- **Rút luật từ review cũ** (từ 0.2, [ADR-41](../adr/0041-creative-features-51-60.md)): `pikawatch rules mine --since <ngày>`, trust level operator. Mỗi luật đề xuất quote ít nhất một comment review gốc kèm link. Kết quả là Patch sửa `AGENTS.md` trên nhánh `pikawatch/rules`.
- **Phản hồi thật** ([ADR-39](../adr/0039-features-41-50.md)): shell ghi vào log phản hồi trên comment của bot: reaction 👍/👎, reply bắt đầu bằng một từ trong `feedback.negativeWords` (mặc định `sai`, `wrong`), thread được resolve mà dòng đó không đổi. `pikawatch doctor` tính tỉ lệ false positive thật theo engine, luật nguồn và mục review. Mặc định bật. Không gửi số liệu ra ngoài.
- **Observability và thông báo** (từ 0.2, [ADR-35](../adr/0035-next-ten-pr-agent-features.md)): `otel.exporter: none | console | otlp | prometheus`, mặc định `none`; span dựng từ log, không gắn URL MR trừ khi bật `otel.includeMrUrl`. `notify.channels` (Slack, Teams, webhook, file), mặc định rỗng. Cả hai chỉ đặt ở config của operator.
- **Identity**:
  - `bot` / `personal`, chọn bằng credential.
  - `gitAuthor`.
  - `commitTrailers`, mặc định `[]`.
  - `commentPrefix`.
  - `commentFooter`, mặc định rỗng.
  - `publish: draft | direct`. Mặc định `draft` khi `personal`, `direct` khi `bot`.
  - Nếu forge chặn tự review bằng tài khoản cá nhân thì shell chuyển sang comment thường.
- **Draft mode**:
  - GitLab: draft notes, người dùng bấm "Submit review".
  - GitHub: pull request review ở trạng thái `PENDING`, người dùng bấm "Submit".
  - Draft mode thuộc adapter Forge, không thêm verb vào core. Marker ẩn vẫn đọc lại được từ draft.

## Extension có sẵn

- **Extension mặc định bật**: `verify`, `dedupe`, `stale`, `cap`, `identity` (không có công tắc `features`), cùng `nits` và `source` (chỉ bỏ hoặc ghi rõ thêm Finding). Option chỉ lọc đầu vào hoặc chỉnh engine có nhãn stage, không có công tắc. Danh sách khóa `features.<tên>` nằm trong `app/features.ts` của repo code.
- **Gate**: extension `gate`, mặc định tắt.
  - Luật mẫu: còn Finding mở trong protected path thì set status `failure`.
  - Status `success` chỉ được set khi các kiểm tra deterministic (linter, protected path, CI) đều đạt. LLM không ra Finding thì chưa đủ để xanh.
  - Gate nối với branch protection của forge.
- **Steward**: extension `steward`, mặc định tắt ([ADR-11](../adr/0011-steward-in-0-1.md), [ADR-21](../adr/0021-no-push-verb.md)). Config:
  - `steward.scope`: `own | assigned | all`, mặc định `own`.
  - `steward.tasks`: `[fix, changelog, docs, rules, docsSync]`, mặc định `[fix]`. `changelog` và `docs` có từ 0.2 ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)). `rules` và `docsSync` có từ 0.2 ([ADR-39](../adr/0039-features-41-50.md)):
    - `rules`: khi một luật nhận đủ `feedback.threshold` phản hồi tiêu cực, Steward đề xuất Patch sửa `AGENTS.md`. Không có memory ẩn. Luật chỉ đổi khi người merge Patch vào default branch. Ở trust level operator, Patch nằm ở nhánh `pikawatch/rules`.
    - `docsSync`: diff chạm `docsSync.api` (glob) mà không chạm `docsSync.docs` (glob) thì Steward đề xuất Patch sửa docs.
  - Chỉ chạy khi `authorCanPush` đúng: MR author có quyền push vào repo và MR không từ fork ([ADR-28](../adr/0028-steward-author-filter.md)). Áp dụng cho cả bốn run mode.
  - Patch không qua evidence rule. Người bấm apply là người duyệt cuối cùng. Đội muốn chặn thêm thì dùng branch protection của forge.
  - Trước khi giao Patch, shell apply Patch lên bản sao worktree và chạy lại `verify.commands`. Lệnh nào xanh trước Patch mà đỏ sau Patch thì Patch bị bỏ. Không có `verify.commands` thì Patch kèm một dòng "chưa chạy test" ([ADR-29](../adr/0029-verify-by-running-commands.md)).
  - Cập nhật nhánh đã tụt sau base chỉ có ở trust level operator. Steward cập nhật nhánh `pikawatch/<mr>` trong worktree, operator tự push.
  - Cách giao Patch theo trust level: xem mục [Contract](#contract).
  - Muốn hành vi khác hẳn (chặn theo path, gộp commit…) thì thêm option hoặc thay extension `steward` ([ADR-31](../adr/0031-many-options-safe-defaults.md)).
- **Review** ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)):
  - `review.scope: head | sinceLast`, mặc định `head`. `sinceLast` chỉ đưa diff từ head đã review lần trước, đọc từ comment tóm tắt run. Head cũ không còn là tổ tiên của head mới thì quay về `head`.
  - `review.sections`, mặc định `[security, tests, effort, ticket]`. Thêm được `split`, `todo`, `failureModes`, `priorityFiles`. Mỗi mục là một prompt file. Mục ra Finding thì qua evidence rule; mục nhận xét chung vào comment tóm tắt run.
  - `language`, mặc định `en`. Áp cho prompt và chuỗi cố định.
  - Mục `ticket` (kiểm theo issue liên kết) chỉ chạy khi MR có issue liên kết ([ADR-37](../adr/0037-pr-agent-features-21-30.md)).
  - `summary.sinceLast`, mặc định `true`: comment tóm tắt run có mục đã sửa, quay lại, còn mở, mới, dựng từ marker ([ADR-37](../adr/0037-pr-agent-features-21-30.md)).
  - `review.waitForCi`, mặc định `false`.
  - `review.scope` có thêm `perCommit` từ 0.2 ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
  - `review.instructions` và `commands.<lệnh>.instructions`: vài dòng thêm vào prompt của lệnh, đọc từ default branch ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
  - `stale.mode: rerun | lineChanged | both`, mặc định `rerun`. `lineChanged` resolve thread của bot khi chính dòng đó bị sửa, không gọi model ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
  - `review.pathInstructions: [{ paths, instructions }]`: hướng dẫn thêm vào prompt khi diff chạm file khớp glob `paths`. Đọc từ default branch ([ADR-39](../adr/0039-features-41-50.md)).
  - `review.sections` thêm được `score` và `verdict` (kèm risk của model). Phần của model chỉ làm gate đỏ được. Verdict đỏ phải trỏ tới ít nhất một Finding đã qua evidence rule; không trỏ được thì bỏ. `gate.minScore` mặc định không đặt ([ADR-39](../adr/0039-features-41-50.md)).
  - `review.refute: none | self | engine:<tên>`, mặc định `none`: adapter bọc engine yêu cầu bác bỏ từng Finding bằng quote; bị bác bằng quote có thật thì bỏ, log ghi lý do [ADR-41](../adr/0041-creative-features-51-60.md).
  - `review.reproduce: off | label | require`, mặc định `off`, từ 0.2: engine trả kèm một test; shell chạy bằng `reproduce.command` trong sandbox, chỉ khi `authorCanPush`. Output là bằng chứng loại lệnh verify. `require` bỏ Finding lỗi không tái hiện được [ADR-41](../adr/0041-creative-features-51-60.md).
  - `review.minConfidence`, mặc định không đặt, từ 0.2: extension `calibration` đọc `ext.confidence` và bỏ Finding dưới ngưỡng. `doctor` gợi ý ngưỡng từ phản hồi thật [ADR-41](../adr/0041-creative-features-51-60.md).
  - `summary.asThread`, mặc định `false`: comment tóm tắt run thành thread resolve được. Chỉ GitLab; trên GitHub shell bỏ option và ghi log ([ADR-39](../adr/0039-features-41-50.md)).
- **Risk check**: extension `risk`, mặc định bật, không gọi model ([ADR-35](../adr/0035-next-ten-pr-agent-features.md)). Gắn cờ `risk.sensitivePaths` và kiểu thay đổi rủi ro: file CI, lockfile, migration, xóa test. Kết quả vào comment tóm tắt run và làm đầu vào cho gate.
- **Labels**: extension `labels`, mặc định tắt, từ 0.2 ([ADR-36](../adr/0036-label-verb.md)). `labels.allowed` (config của operator), `labels.kinds: [effort, security, custom]`.
- **Mutation** (từ 0.2, [ADR-41](../adr/0041-creative-features-51-60.md)): extension `mutation`, mặc định tắt. Chỉ mutate dòng bị đổi. `mutation.command` là lệnh của đội (ví dụ Stryker `--incremental`); không đặt thì dùng bộ mutant có sẵn: đảo điều kiện, lệch biên một đơn vị, bỏ một lời gọi. Cần `verify.commands` và `authorCanPush`. Mutant còn sống thành Finding, giới hạn bằng `mutation.perLine` và `mutation.perMr`.
- **Preview luật** (từ 0.2, [ADR-41](../adr/0041-creative-features-51-60.md)): extension `rulesPreview`, mặc định tắt. MR sửa file luật thì replay `rulesPreview.mrs` MR gần nhất với luật ở default branch và với luật của MR, rồi comment chênh lệch lên MR đó. Luật của MR không dùng để review MR nào. Chỉ chạy khi `authorCanPush`.
- **Lỗi cũ quay lại** (từ 0.2, [ADR-41](../adr/0041-creative-features-51-60.md)): extension `recurrence`, mặc định tắt. Fingerprint là rule ID và đoạn code đã chuẩn hóa. Finding trùng fingerprint của lỗi đã sửa thì thêm dòng "đã từng sửa ở !<số>". Chỉ đọc log JSONL.
- **Xung đột giữa MR** (từ 0.3, [ADR-41](../adr/0041-creative-features-51-60.md)): extension `conflicts`, mặc định tắt. Lọc cặp MR đang mở cùng chạm một file có hunk gần nhau. Shell merge thử hai head trong sandbox và chạy `verify.commands` (cần `authorCanPush` trên cả hai). Finding trên MR A chỉ quote từ diff của A hoặc output do shell ghi.
- **Triage**: extension `triage`, mặc định tắt, từ 0.3 ([ADR-39](../adr/0039-features-41-50.md), [ADR-40](../adr/0040-issue-target-for-comment-and-label.md)). Đọc issue mới, đề xuất label trong `labels.allowed`. `triage.mode: comment | label`, mặc định `comment`. Nội dung issue là đầu vào không được tin. Reconciler dùng `updated_at` của issue và marker thay cho head. Nguồn event: `watch`, `webhook`, `ci` trên GitHub (`issues`); GitLab dùng scheduled pipeline quét issue mới.
- **Describe**: extension `describe`, mặc định tắt ([ADR-33](../adr/0033-description-verb.md)).
  - `describe.target: description | comment`, mặc định `description`.
  - `describe.title: keep | suggest`, mặc định `keep`.
  - `describe.diagram` (mermaid) và `describe.walkthrough`, mặc định `true` ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
- **Lệnh qua comment** ([ADR-34](../adr/0034-comment-commands.md)): `review`, `ask <câu hỏi>` (trên MR hoặc trên một dòng code), `describe`, `config`, `help` ([ADR-37](../adr/0037-pr-agent-features-21-30.md)). `config` in config đang có hiệu lực kèm nguồn của từng key; key của config operator chỉ hiện tên.
  - `ask.history: session | text | none`, mặc định `session`: câu hỏi tiếp theo trong thread mở lại session engine của câu trước. Không có session (luôn vậy ở `ci`) thì đưa văn bản hỏi đáp trước vào job ([ADR-38](../adr/0038-pr-agent-features-31-40.md)).
  - `commands.prefix`, mặc định `/pikawatch`.
  - `commands.callers: operator | push | anyone | [username…]`, mặc định `push`. `anyone` chỉ đặt được ở config của operator.
  - `commands.cap`: số lệnh tối đa mỗi MR, mặc định bật.
  - Nguồn event: `watch` đọc comment mới trên MR được giao; `webhook` nhận event comment; `ci` chỉ trên GitHub (`issue_comment`), vì GitLab CI không có nguồn pipeline nào từ comment.
- **Cap**: giới hạn số comment cho mỗi head, mặc định bật. Không có cap thì malicious engine dùng evidence thật vẫn đăng được bao nhiêu comment cũng được.
- **Circuit breaker**: supervisor bọc engine, ngắt sau N lần lỗi liên tiếp.

## Core và config

- **Reconciler**: các bước là ingest → bỏ head cũ → đọc lại comment của bot → dispatch job → `afterEngine` → build plan → `beforePublish` → kiểm evidence rule → đăng / resolve / set status → lưu cache.
- **Config**: `auth.json` nằm ngoài git và giữ credential. `settings.json` gộp theo thứ tự: config global của operator → repo settings của tổ chức (từ 0.3) → config project → `.pikawatch/settings.json` theo thư mục (từ 0.3). Mỗi extension có nhiều option, mặc định an toàn. Option nới ranh giới an toàn chỉ đặt được ở config global của operator, không đặt được từ config trong repo ([ADR-31](../adr/0031-many-options-safe-defaults.md)).
- **Login Keychain dùng chung**: engine dùng login Keychain sẵn có (`shared-login`) không được coi là cách ly, nên luôn ở draft mode.
- **Tên và mặc định của option** (bảng đầy đủ ở `schema/settings.json` của repo code): `engine.name` `pi`, `engine.model` mặc định của engine, `engine.timeout` 900 giây, `engine.retries` 2, `engine.passEnv` `[]`, `engine.userConfig` `false`, `engine.breaker` 3 lần / 30 phút, `sandbox.engineHosts`/`commandHosts`/`readPaths` `[]`, `webhook.host` `127.0.0.1`, `webhook.port` 8787, `webhook.maxBodyBytes` 5 MiB, `webhook.concurrency` 2, `watch.intervalSeconds` 60, `secretScan.command` không đặt, `cap.perHead` 15, `maxDiffLines` 5000, `review.commitMessages` 50, `commands.cap` 20, `feedback.threshold` 3, `remind.after` `72h`, `mutation.perLine` 1, `mutation.perMr` 10, `rulesPreview.mrs` 10, `conflicts.hunkDistance` 20, `gate.protectedPaths` `[]`, `autonomy.blockSeverity` `major`, `risk.sensitivePaths` `[]` cộng dồn qua các lớp.
- **Autonomy** (từ 0.2, `experimental`, [ADR-43](../adr/0043-autonomy-mode.md)): `autonomy.level: off | push | approve | merge`, mặc định `off`, chỉ đặt ở config global của operator. Cần identity là tài khoản bot.
  - `push`: commit thường lên source branch của MR hoặc nhánh `pikawatch/*`; không force-push, không push lên default branch hay nhánh protected, không xóa nhánh. Commit có trailer `Pikawatch-Run`.
  - `merge`: chỉ bật cơ chế tự merge khi pipeline xanh của forge; branch protection là chốt cuối.
  - Cổng, tất cả phải xanh, fail closed: `authorCanPush` và không fork; check bắt buộc của forge xanh; lệnh verify xanh và Patch không làm đỏ lệnh đang xanh; không còn Finding mở từ `autonomy.blockSeverity`; `autonomy.secondEngine` đồng ý; diff không chạm `risk.sensitivePaths` (`autonomy.sensitivePaths: block | crossEngine`, mặc định `block`).
  - `autonomy.rules: human | gated`, mặc định `human`. `gated`: Patch sửa `AGENTS.md` tự merge khi preview luật cho thấy false positive không tăng, số lỗi bắt được không giảm, và engine thứ hai đồng ý.
  - MR được approve hay merge tự động có label `pikawatch:autonomous`. Pipeline trên default branch đỏ vì một commit merge tự động thì Pikawatch mở MR revert.
- **Feature gate** [ADR-42](../adr/0042-feature-stages-and-rollback.md): mỗi tính năng có stage `experimental | stable | deprecated`. Tính năng `experimental` tắt mặc định, bật bằng `features.<tên>: true`; tính năng có option nới ranh giới thì khóa này chỉ đặt ở config của operator. Core và ranh giới an toàn bắt buộc không qua gate. Log và lệnh `config` ghi stage của từng tính năng đang bật. `deprecated` vẫn chạy, log và `doctor` cảnh báo.
- **Log**: JSONL append-only ở shell, đã che secret ([ADR-9](../adr/0009-audit-log-open.md)). Mỗi run ghi lại nguyên lệnh đã gọi engine: lệnh, flag và phiên bản engine.
  - Log ghi tham chiếu session của engine cho mỗi run. Mỗi Finding gắn với run sinh ra nó ([ADR-30](../adr/0030-engine-session-in-log.md)).
  - Ở `local` và `watch`, shell copy session file ra khỏi sandbox, để cạnh log. Ở `ci` và `webhook`, giữ session là tùy chọn, mặc định tắt.
  - Operator mở lại bằng lệnh của engine, ví dụ `pi --session <id> --fork`.
- **Bên trong engine**: extension, skill và hook bên trong engine (ví dụ extension của Pi) thuộc engine, không thuộc core. Operator cài chúng trong sandbox profile ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)).

## Eval

- **Eval**:
  - Test double, self-initializing fake.
  - Eval set cân bằng 20–50 ca.
  - Kho PR lịch sử, mutation trên diff.
  - Phân tích lỗi (open coding → axial coding) trên 30 trace đầu.
  - LLM chấm điểm đã được hiệu chuẩn, có lối thoát `"Unknown"`.
- **Contract test theo port**: mỗi port (`Trigger`, `Engine`, `Forge`) có một test suite chạy với fake. Mỗi adapter phải qua suite của port mình. Thêm một ca end-to-end thật cho mỗi forge và mỗi trust level.

## Forge đặc thù

- **GitHub fork**: workflow mặc định tắt ở fork. Event `pull_request` từ fork chỉ phát ở repo gốc, với `GITHUB_TOKEN` chỉ đọc và không có secrets.

## Ghi chú thị trường

- **Đối thủ**: CodeRabbit tính phí theo credit `Carrots`, threshold Enterprise là 500 seats, và có bộ 6 sản phẩm quản trị SaaS. Forge bán `GitLab Credits`, `GitHub AI Credits` kèm Actions minutes.

## Release

Pi release theo ba đường: script cài một dòng có pin toàn bộ dependency, npm global, và Nix. Pikawatch đi theo cùng cách đó, thêm hai đường cho chạy không người canh.

| Đường | Hình thức | Dùng khi |
|---|---|---|
| Script cài | một dòng, pin phiên bản engine | Máy cá nhân, chạy local |
| npm global | package trên npm, không chạy lifecycle script | Đã có Node, muốn quản lý bằng npm |
| Image OCI | image có sẵn sandbox | CI và webhook |
| CI component, Action | one-line CI template | Đội dùng GitLab CI hoặc GitHub Actions |
| Skill cài đặt | skill cho agent | Người dùng nhờ agent cài hộ |

Mọi đường đều có lệnh kiểm phiên bản và lệnh tự cập nhật. Không đường nào chạy lifecycle script. Phép thử chung: từ lúc cài tới review draft đầu tiên dưới 10 phút.
