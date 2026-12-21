# Micro: spec và chi tiết

> **Spec cho 0.1.** Repo không có mã. Mọi hành vi mô tả ở đây là thiết kế.

*Tách từ `macro.md`. Macro giữ chiến lược; tệp này giữ chi tiết cài đặt. Đây là nơi duy nhất ghi trường của các hợp đồng; tài liệu khác link về đây.*

## Hợp đồng

- **Hợp đồng Finding** (đóng băng trước 1.0, [ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)): `{ path, range: { start, end }, scope: line | file | mr, body, evidence, ext? }`. `evidence` là đoạn trích nguyên văn có trong diff hoặc trong một tệp ở head của MR. Với `scope: mr`, `evidence` phải có trong diff, và `path` là tệp chứa đoạn đó ([ADR-23](../adr/0023-evidence-rule-scope.md)). Luật bằng chứng chặn đoạn trích không có thật, không chặn nhận định sai. `ext` chứa mức độ, mã luật, fingerprint…; lõi không đọc.
- **Job**: `{ mr: { repo, mr, head, base }, diff, rules, ciLog? }`. `ciLog` chỉ có ở job Steward. Không kèm token.
- **Plan** (đầu ra sau extension): `{ post: Finding[], resolve: key[], status?: { state, text } }`.
- **Hook**: `afterEngine(findings, ctx)` và `beforePublish(plan, ctx)`. `ctx` gồm sự kiện, diff, luật, comment đã đăng, resource. Luật bằng chứng chạy lại sau `beforePublish`.
- **Bên ghi forge**: `comment`, `resolve`, `status`. Danh sách đóng ([ADR-18](../adr/0018-closed-verb-list.md), [ADR-21](../adr/0021-no-push-verb.md)). Token chỉ nằm trong tiến trình lõi; hook chạy trong cùng tiến trình nên có quyền ngang lõi. Danh sách động từ ràng buộc extension tử tế, không phải ranh giới an toàn ([ADR-20](../adr/0020-extensions-are-trusted-code.md)).
- **Patch**: đầu ra của job Steward. Lõi không đẩy Patch ([ADR-21](../adr/0021-no-push-verb.md)) và không đọc nội dung Patch. Cách giao theo mức tin cậy:
  - Sự kiện bên ngoài: Patch nằm trong vùng diff mà forge cho comment thì thành suggestion; còn lại thành comment chứa patch, kèm lệnh `git apply`.
  - Người vận hành: vỏ áp Patch vào worktree trên máy, nhánh `pikawatch/<mr>`. Người vận hành xem rồi tự đẩy bằng git.
- **Bên đọc forge**: `headOf`, `diff`, `defaultBranchFile`, `ownComments` (đọc lại từ marker mọi comment bot đã đăng, kể cả comment người dùng đã đóng), `ciLog` (log của pipeline gần nhất trên head, cho Steward), `assignedMrs` (MR được giao cho người vận hành, cho `watch`), `authorCanPush` (tác giả MR có quyền đẩy vào repo và MR không từ fork, cho Steward, [ADR-28](../adr/0028-steward-author-filter.md)).
- **Năng lực của forge**: mỗi adapter khai báo `{ draft, suggestion, status }`. Vỏ chọn cách đăng theo khai báo: thiếu `draft` thì không có chế độ nháp và báo một dòng; thiếu `suggestion` thì Patch thành comment kèm diff.
- **Bộ nạp luật**: gộp theo thứ tự gói luật dùng chung → `AGENTS.md` ở gốc (hoặc `rulesPath`) → `AGENTS.md` trong thư mục của tệp. Tệp gần hơn thắng khi luật mâu thuẫn. Mọi tệp đều đọc từ nhánh mặc định qua `defaultBranchFile`.
- **Marker ẩn**: `<!-- pikawatch:<key> -->` cuối mỗi comment; khóa là 16 ký tự đầu của sha256(đường dẫn, khoảng dòng, nội dung). Marker thuộc reconciler trong lõi ([ADR-22](../adr/0022-core-test-and-marker.md)). Bật mặc định; tắt bằng `Deps.marker = false` (lấy từ cấu hình danh tính), khi đó chấp nhận rủi ro trùng sau crash. Chỉ tắt được ở mức người vận hành ([ADR-15](../adr/0015-two-trust-levels.md)).

## Chế độ chạy và vỏ

- **Chế độ chạy** (`app/run-mode`): `local | watch | ci | webhook`, dò theo biến môi trường của CI và theo lệnh khởi động. `watch` chạy nền trên máy người vận hành và theo dõi `assignedMrs` ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).
- **Mức tin cậy** ([ADR-15](../adr/0015-two-trust-levels.md)). Mọi luật của vỏ suy từ đây:

  | | Người vận hành (`local`, `watch`) | Sự kiện bên ngoài (`ci`, `webhook`) |
  |---|---|---|
  | `--rules` | cho | từ chối, thoát lỗi |
  | Tắt marker | cho | không |
  | Credential mẫu | API key hoặc OAuth | API key |
  | Không có hộp | đăng nháp | đăng nháp |
  | Tài khoản cá nhân | mặc định nháp | mặc định nháp |
  | Patch của Steward | áp vào worktree trên máy | đề xuất trên forge |

  Ở `ci`, cột bên phải chỉ chặn nội dung diff. Người đẩy được nhánh nguồn sửa được pipeline, nên bỏ qua được các luật này ([ADR-24](../adr/0024-ci-mode-boundary.md)).

- **Quyền trên forge theo chế độ** (tra ngày 21/12/2026):
  - `local`, `watch`: token cá nhân với quyền `Developer` là đủ.
  - `ci` trên GitLab: cần người có quyền `Maintainer` thêm biến CI/CD chứa token và credential; `Developer` không quản biến CI/CD ([GitLab Docs](https://docs.gitlab.com/user/permissions/), [issue 421795](https://gitlab.com/gitlab-org/gitlab/-/issues/421795)). Danh sách endpoint mà `CI_JOB_TOKEN` gọi được không có endpoint tạo note trên MR ([GitLab Docs](https://docs.gitlab.com/ci/jobs/fine_grained_permissions/)).
  - `ci` trên GitHub: bảng vai trò hiện tại cho quyền `Write` tạo secret của Actions ([GitHub Docs](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)). Tài liệu cũ hơn ghi cần quyền admin, nên phải thử lại trên tài khoản thật.
  - `webhook`: GitLab cần `Maintainer` để tạo webhook của dự án (bảng quyền bản 16.4, [archives.docs.gitlab.com](https://archives.docs.gitlab.com/16.4/ee/user/permissions.html)). GitHub cần quyền `Admin` (bảng vai trò của GitHub Enterprise Server 3.23, [docs.github.com](https://docs.github.com/enterprise-server@3.23/articles/repository-permission-levels-for-an-organization)). Cả hai cần đối chiếu với bản hiện hành.
- **Token của lõi** ([ADR-20](../adr/0020-extensions-are-trusted-code.md)): phạm vi do người vận hành chọn. Lõi cần quyền comment, đóng thread và đặt trạng thái; `watch` cần đọc MR được giao trên mọi dự án được theo dõi. Cách thu hẹp: project access token trên GitLab, token cá nhân fine-grained trên GitLab (chính thức từ 19.2) và GitHub.
- **Nạp extension** ([ADR-20](../adr/0020-extensions-are-trusted-code.md)): chỉ từ cấu hình global của người vận hành, có ghim phiên bản. Tệp cấu hình trong repo chỉ chọn và chỉnh extension đã cài; không khai báo được gói mới.
- **Credential của engine** ([ADR-25](../adr/0025-engine-credentials-like-pi.md)): API key hoặc OAuth thuê bao, kể cả thuê bao Claude, giữ trong `auth.json` của vỏ như Pi. Vỏ đưa credential của model vào hộp của engine; token forge không vào hộp.
  - Tài liệu cài đặt trích nguyên văn điều khoản Anthropic: bên thứ ba không được lưu credential Claude.ai; ngoại lệ là bản Claude Code gốc mà người dùng tự đăng nhập. Người dùng tự đọc điều khoản của hãng.
- **Tệp cấu hình của engine** ([ADR-27](../adr/0027-engine-config-from-default-branch.md)): trước khi giao job, vỏ thay trong worktree các đường dẫn mà adapter engine khai báo bằng bản ở nhánh mặc định, cùng commit mà bộ nạp luật đọc. Đường dẫn không có ở nhánh mặc định thì bị xóa. Thay đổi của MR trên các tệp đó vẫn nằm trong diff.
  - Pi: `AGENTS.md`, `AGENTS.override.md`, `CLAUDE.md`, `.pi/`, `.agents/`.
  - Claude Code: danh sách mà Claude Code Action dùng (`.claude/`, `.mcp.json`, `.claude.json`, `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` và vài tệp khác).
- **Gọi engine** ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)): engine chạy như tiến trình riêng trong hộp. Pi qua `pi --mode rpc` hoặc chế độ print; Claude Code ở chế độ headless. Hồ sơ hộp không mang cấu hình engine riêng của người dùng vào, trừ khi người vận hành chọn.
- **Phiên bản engine**: adapter đọc phiên bản engine khi khởi động. Phiên bản chưa qua bộ phát lại thì vỏ báo một dòng và chạy ở chế độ nháp. Image cho `ci` và `webhook` ghim phiên bản.
- **Thử luật cục bộ**: `--rules <tệp>` bọc bên đọc forge để `defaultBranchFile` trả về tệp cục bộ. Không sửa lõi.
- **Tuần tự theo MR**: webhook xếp hàng theo khóa `repo#mr` trong tiến trình; mẫu GitLab CI dùng `resource_group`, mẫu GitHub Actions dùng `concurrency` theo số PR. Hàng đợi chỉ có trong một chế độ: chạy nhiều chế độ trên cùng một MR có thể đăng trùng, nên hướng dẫn cài khuyên mỗi MR một chế độ.
- **Ngưỡng diff**: `settings.maxDiffLines`; vượt thì adapter Engine trả rỗng và vỏ báo một dòng "MR quá lớn để review tự động".
- **Không tự viết thử lại**: forge lỗi hoặc giới hạn tốc độ thì vỏ báo lỗi rõ và thoát mã khác 0 để CI hiện đỏ. Lượt sau nhận ra phần đã đăng qua marker. Nếu engine chạy lại và diễn đạt khác thì có thể trùng; ca này chưa đo ([ADR-22](../adr/0022-core-test-and-marker.md)).
- **Máy CI không giữ cache**: reconciler đọc lại từ forge cả comment bot đã đăng mà người dùng đã đóng, để không đăng lại thứ người đã gạt đi.
- **Quét secret trước job**: tùy chọn, gọi công cụ quét có sẵn (ví dụ gitleaks) trên diff; thấy secret thì không giao job.
- **Chi phí**: engine in số token ra stderr dạng JSON một dòng; vỏ ghi vào nhật ký; `pikawatch doctor` cộng tổng.
- **Danh tính**: `bot` / `personal` (chọn bằng credential), `gitAuthor`, `commitTrailers` (mặc định `[]`), `commentPrefix`, `commentFooter` (mặc định rỗng), `publish: draft | direct` (mặc định `draft` khi `personal`, `direct` khi `bot`). Forge chặn tự review bằng tài khoản cá nhân thì chuyển sang comment thường.
- **Chế độ nháp**: GitLab draft notes, người dùng bấm "Submit review"; GitHub pull request review ở trạng thái `PENDING`, người dùng bấm "Submit". Thuộc adapter Forge, không thêm động từ vào lõi. Marker ẩn vẫn đọc lại được từ nháp.

## Extension có sẵn

- **Gate**: extension `gate`, mặc định tắt. Luật mẫu: có Finding còn mở trong đường dẫn bảo vệ thì đặt trạng thái `failure`. Trạng thái `success` chỉ đặt khi các kiểm tra xác định (linter, đường dẫn bảo vệ, CI) đạt; LLM không có Finding không đủ để xanh. Nối với branch protection của forge.
- **Steward**: extension `steward`, mặc định tắt ([ADR-11](../adr/0011-steward-in-0-1.md), [ADR-21](../adr/0021-no-push-verb.md)). Cấu hình:
  - `steward.scope`: `own | assigned | all`; mặc định `own`.
  - Chỉ chạy khi `authorCanPush` đúng: tác giả có quyền đẩy vào repo và MR không từ fork ([ADR-28](../adr/0028-steward-author-filter.md)). Áp cho cả bốn chế độ.
  - Patch không qua luật bằng chứng. Người bấm áp dụng là người duyệt cuối; đội muốn chặn thêm thì dùng luật bảo vệ nhánh của forge.
  - Cập nhật nhánh tụt sau chỉ ở mức người vận hành: Steward cập nhật nhánh `pikawatch/<mr>` trong worktree, người vận hành tự đẩy.
  - Cách giao Patch theo mức tin cậy ở mục [Hợp đồng](#hợp-đồng).
  - Muốn hành vi khác (chặn theo đường dẫn, gộp commit…) thì thay extension `steward` ([ADR-13](../adr/0013-config-is-data.md)).
- **Cap**: trần số comment mỗi head, mặc định bật (không có cap thì engine xấu dùng bằng chứng thật vẫn đăng được số comment tùy ý).
- **Bộ ngắt**: tiến trình bọc engine, ngắt sau N lần lỗi liên tiếp.

## Lõi và cấu hình

- **Reconciler**: các bước là ingest → bỏ head cũ → đọc lại comment của bot → giao job → `afterEngine` → lập plan → `beforePublish` → kiểm luật bằng chứng → đăng/đóng/đặt trạng thái → lưu cache.
- **Cấu hình**: `auth.json` ngoài git giữ credential; `settings.json` gộp global + project. Cấu hình chỉ chứa dữ liệu: đường dẫn, tên, ngưỡng, tài khoản, chuỗi danh tính ([ADR-13](../adr/0013-config-is-data.md)).
- **Nhật ký**: JSONL append-only ở lớp vỏ, đã che secret ([ADR-9](../adr/0009-audit-log-open.md)). Mỗi lượt ghi cả nguyên lệnh đã gọi engine: lệnh, cờ và phiên bản engine.
- **Engine nội bộ**: extension, skill và hook bên trong engine (ví dụ extension của Pi) thuộc engine, không thuộc lõi. Người vận hành cài chúng trong hồ sơ hộp ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)).

## Eval

- **Eval**:
  - Test double, self-initializing fake.
  - Bộ eval cân bằng 20–50 ca.
  - Kho PR lịch sử, mutation trên diff.
  - Phân tích lỗi (open coding → axial coding) trên 30 trace đầu.
  - LLM chấm điểm đã hiệu chuẩn, có lối thoát `"Unknown"`.
- **Kiểm hợp đồng theo port** ([ADR-17](../adr/0017-contract-tests-per-port.md)): mỗi port (`Trigger`, `Engine`, `Forge`) có một bộ kiểm chạy với fake; mỗi adapter qua bộ của port mình. Thêm một ca đầu-cuối thật cho mỗi forge và mỗi mức tin cậy.

## Forge đặc thù

- **GitHub fork**: workflow tắt mặc định ở fork. Sự kiện `pull_request` từ fork chỉ phát ở repo gốc, với `GITHUB_TOKEN` chỉ đọc và không có secrets.

## Ghi chú thị trường

- **Đối thủ**: CodeRabbit tính phí theo tín dụng `Carrots`, ngưỡng Enterprise 500 seats, bộ 6 sản phẩm quản trị SaaS. Forge bán `GitLab Credits`, `GitHub AI Credits` kèm Actions minutes.

## Cách phát hành

Pi phát hành theo ba đường: script cài một dòng có ghim toàn bộ phụ thuộc, npm toàn cục, và Nix. Pikawatch theo cùng hình, thêm hai đường cho chạy không người canh.

| Đường | Hình thức | Dùng khi |
|---|---|---|
| Script cài | một dòng, ghim phiên bản engine | Máy cá nhân, chạy cục bộ |
| npm toàn cục | gói trên npm, không chạy lifecycle script | Đã có Node, muốn quản lý bằng npm |
| Image OCI | image có hộp ngoài sẵn | CI và webhook |
| CI component, Action | mẫu CI một dòng | Đội dùng GitLab CI hoặc GitHub Actions |
| Skill cài đặt | skill cho agent | Người dùng nhờ agent cài hộ |

Mọi đường đều có lệnh kiểm phiên bản và lệnh tự cập nhật. Không đường nào chạy lifecycle script. Phép thử chung: từ lúc cài tới review nháp đầu tiên dưới 10 phút.
