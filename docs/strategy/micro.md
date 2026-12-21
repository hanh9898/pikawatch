# Micro: spec và chi tiết

> **Spec cho 0.1.** Repo không có mã. Mọi hành vi mô tả ở đây là thiết kế.

*Tách từ `macro.md`. Macro giữ chiến lược; tệp này giữ chi tiết cài đặt. Đây là nơi duy nhất ghi trường của các hợp đồng; tài liệu khác link về đây.*

## Hợp đồng

- **Hợp đồng Finding** (đóng băng trước 1.0, [ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)): `{ path, range: { start, end }, scope: line | file | mr, body, evidence, ext? }`. `evidence` là đoạn trích nguyên văn có trong diff hoặc trong một tệp ở head của MR. Với `scope: mr`, `path` là tệp chứa bằng chứng. `ext` chứa mức độ, mã luật, fingerprint…; lõi không đọc.
- **Job**: `{ mr: { repo, mr, head, base }, diff, rules, ciLog? }`. `ciLog` chỉ có ở job Steward. Không kèm token.
- **Plan** (đầu ra sau extension): `{ post: Finding[], resolve: key[], status?: { state, text } }`.
- **Hook**: `afterEngine(findings, ctx)` và `beforePublish(plan, ctx)`. `ctx` gồm sự kiện, diff, luật, comment đã đăng, resource. Luật bằng chứng chạy lại sau `beforePublish`.
- **Bên ghi forge**: `comment`, `resolve`, `status`, `push`. Danh sách đóng ([ADR-18](../adr/0018-closed-verb-list.md)). `push` chỉ đẩy lên nhánh nguồn của MR, không force-push ([ADR-11](../adr/0011-steward-in-0-1.md)). Token chỉ nằm trong tiến trình lõi; hook chạy trong cùng tiến trình nên có quyền ngang lõi.
- **Patch**: đầu ra của job Steward. Mặc định thành comment đề xuất; chỉ đi qua `push` khi `steward.ciWithoutSecrets: true` ([ADR-14](../adr/0014-steward-suggests-by-default.md)). Lõi không đọc nội dung Patch.
- **Bên đọc forge**: `headOf`, `diff`, `defaultBranchFile`, `ownComments` (đọc lại từ marker mọi comment bot đã đăng, kể cả comment người dùng đã đóng), `ciLog` (log của pipeline gần nhất trên head, cho Steward), `assignedMrs` (MR được giao cho người vận hành, cho `watch`).
- **Năng lực của forge**: mỗi adapter khai báo `{ draft, suggestion, status }`. Vỏ chọn cách đăng theo khai báo: thiếu `draft` thì không có chế độ nháp và báo một dòng; thiếu `suggestion` thì Patch thành comment kèm diff.
- **Bộ nạp luật**: gộp theo thứ tự gói luật dùng chung → `AGENTS.md` ở gốc (hoặc `rulesPath`) → `AGENTS.md` trong thư mục của tệp. Tệp gần hơn thắng khi luật mâu thuẫn. Mọi tệp đều đọc từ nhánh mặc định qua `defaultBranchFile`.
- **Marker ẩn**: `<!-- pikawatch:<key> -->` cuối mỗi comment; khóa là 16 ký tự đầu của sha256(đường dẫn, khoảng dòng, nội dung). Bật mặc định; tắt bằng `Deps.marker = false` (lấy từ cấu hình danh tính), khi đó chấp nhận rủi ro trùng sau crash. Chỉ tắt được ở mức người vận hành ([ADR-15](../adr/0015-two-trust-levels.md)).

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

- **Credential của engine**: API key hoặc OAuth thuê bao, giữ trong `auth.json`.
- **Phiên bản engine**: adapter đọc phiên bản engine khi khởi động. Phiên bản chưa qua bộ phát lại thì vỏ báo một dòng và chạy ở chế độ nháp. Image cho `ci` và `webhook` ghim phiên bản.
- **Thử luật cục bộ**: `--rules <tệp>` bọc bên đọc forge để `defaultBranchFile` trả về tệp cục bộ. Không sửa lõi.
- **Tuần tự theo MR**: webhook xếp hàng theo khóa `repo#mr` trong tiến trình; mẫu GitLab CI dùng `resource_group`, mẫu GitHub Actions dùng `concurrency` theo số PR.
- **Ngưỡng diff**: `settings.maxDiffLines`; vượt thì adapter Engine trả rỗng và vỏ báo một dòng.
- **Quét secret trước job**: tùy chọn, gọi công cụ quét có sẵn (ví dụ gitleaks) trên diff; thấy secret thì không giao job.
- **Chi phí**: engine in số token ra stderr dạng JSON một dòng; vỏ ghi vào nhật ký; `pikawatch doctor` cộng tổng.
- **Danh tính**: `bot` / `personal` (chọn bằng credential), `gitAuthor`, `commitTrailers` (mặc định `[]`), `commentPrefix`, `commentFooter` (mặc định rỗng), `publish: draft | direct` (mặc định `draft` khi `personal`, `direct` khi `bot`). Forge chặn tự review bằng tài khoản cá nhân thì chuyển sang comment thường.
- **Chế độ nháp**: GitLab draft notes, người dùng bấm "Submit review"; GitHub pull request review ở trạng thái `PENDING`, người dùng bấm "Submit". Thuộc adapter Forge, không thêm động từ vào lõi. Marker ẩn vẫn đọc lại được từ nháp.

## Extension có sẵn

- **Gate**: extension `gate`, mặc định tắt. Luật mẫu: có Finding còn mở trong đường dẫn bảo vệ thì đặt trạng thái `failure`. Trạng thái `success` chỉ đặt khi các kiểm tra xác định (linter, đường dẫn bảo vệ, CI) đạt; LLM không có Finding không đủ để xanh. Nối với branch protection của forge.
- **Steward**: extension `steward`, mặc định tắt ([ADR-11](../adr/0011-steward-in-0-1.md), [ADR-14](../adr/0014-steward-suggests-by-default.md)). Cấu hình:
  - `steward.scope`: `own | assigned | all`; mặc định `own`.
  - `steward.ciWithoutSecrets`: mặc định `false`. Khi `false`, Patch thành comment đề xuất (GitLab suggestion, GitHub suggested change). Khi `true`, Patch được đẩy bằng `push`; `pikawatch doctor` kiểm phần kiểm được của khai báo [chưa tra API cụ thể].
  - Muốn hành vi khác (chặn theo đường dẫn, gộp commit…) thì thay extension `steward` ([ADR-13](../adr/0013-config-is-data.md)).
- **Cap**: trần số comment mỗi head, mặc định bật (không có cap thì engine xấu dùng bằng chứng thật vẫn đăng được số comment tùy ý).
- **Bộ ngắt**: tiến trình bọc engine, ngắt sau N lần lỗi liên tiếp.

## Lõi và cấu hình

- **Reconciler**: các bước là ingest → bỏ head cũ → đọc lại comment của bot → giao job → `afterEngine` → lập plan → `beforePublish` → kiểm luật bằng chứng → đăng/đóng/đặt trạng thái/đẩy → lưu cache.
- **Cấu hình**: `auth.json` ngoài git giữ credential; `settings.json` gộp global + project. Cấu hình chỉ chứa dữ liệu: đường dẫn, tên, ngưỡng, tài khoản, chuỗi danh tính ([ADR-13](../adr/0013-config-is-data.md)).
- **Nhật ký**: JSONL append-only ở lớp vỏ, đã che secret ([ADR-9](../adr/0009-audit-log-open.md)).
- **Engine nội bộ**: hook bên trong Native Engine (`beforeToolCall`, `transformContext`…) thuộc engine, không thuộc lõi.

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
