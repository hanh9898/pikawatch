# Micro: spec và chi tiết

> **Spec cho 0.1.** Repo không có mã. Mọi hành vi mô tả ở đây là thiết kế.

*Tách từ `macro.md`. Macro giữ chiến lược; tệp này giữ chi tiết cài đặt.*

## Hợp đồng

- **Hợp đồng Finding (đóng băng ở 0.1)**: `{ path, line, body, evidence, ext? }`. `evidence` là đoạn trích nguyên văn có trong diff. `ext` chứa mức độ, mã luật, fingerprint…; lõi không đọc.
- **Job**: `{ mr: { repo, mr, head, base }, diff, rules }`. Không kèm token.
- **Plan** (đầu ra sau extension): `{ post: Finding[], resolve: key[], status?: { state, text } }`.
- **Hook**: `afterEngine(findings, ctx)` và `beforePublish(plan, ctx)`. `ctx` gồm sự kiện, diff, luật, comment đã đăng, resource. Luật bằng chứng chạy lại sau `beforePublish`.
- **Bên ghi forge**: `comment`, `resolve`, `status`, `push`. `push` chỉ đẩy lên nhánh nguồn của MR, không force-push ([ADR-11](../adr/0011-steward-in-0-1.md)).
- **Patch**: đầu ra của job Steward; lõi không đọc nội dung, chỉ chuyển cho `push` sau khi vỏ kiểm tệp nhạy cảm.
- **Bên đọc forge**: `headOf`, `diff`, `defaultBranchFile`, `ownComments` (đọc lại từ marker mọi comment bot đã đăng, kể cả comment người dùng đã đóng).
- **Marker ẩn**: `<!-- pikawatch:<key> -->` cuối mỗi comment; khóa là 16 ký tự đầu của sha256(đường dẫn, dòng, nội dung). Bật mặc định; tắt bằng `Deps.marker = false` (lấy từ cấu hình danh tính), khi đó chấp nhận rủi ro trùng sau crash. Vỏ không cho tắt ở chế độ CI.

## Chế độ chạy và vỏ

- **Chế độ chạy** (`app/run-mode`): `local | watch | ci | webhook`, dò theo biến môi trường của CI và theo lệnh khởi động. Quyết định: dò hộp (không có thì `publish: draft`), cho phép `--rules` (chỉ `local`), cho phép tắt marker (không ở `ci`). `watch` chạy nền trên máy người vận hành, theo dõi MR được giao, quyết định như `local` ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).
- **Credential của engine**: API key hoặc OAuth thuê bao, giữ trong `auth.json`. Mẫu `ci` và `webhook` mặc định dùng API key ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).
- **Thử luật cục bộ**: `--rules <tệp>` bọc bên đọc forge để `defaultBranchFile` trả về tệp cục bộ. Không sửa lõi.
- **Tuần tự theo MR**: webhook xếp hàng theo khóa `repo#mr` trong tiến trình; mẫu GitLab CI dùng `resource_group`, mẫu GitHub Actions dùng `concurrency` theo số PR.
- **Ngưỡng diff**: `settings.maxDiffLines`; vượt thì adapter Engine trả rỗng và vỏ báo một dòng.
- **Quét secret trước job**: tùy chọn, gọi công cụ quét có sẵn (ví dụ gitleaks) trên diff; thấy secret thì không giao job.
- **Chi phí**: engine in số token ra stderr dạng JSON một dòng; vỏ ghi vào nhật ký; `pikawatch doctor` cộng tổng.
- **Danh tính**: `bot` / `personal` (chọn bằng credential), `gitAuthor`, `commitTrailers` (mặc định `[]`), `commentPrefix`, `commentFooter` (mặc định rỗng), `publish: draft | direct` (mặc định `draft` khi `personal`, `direct` khi `bot`). Forge chặn tự review bằng tài khoản cá nhân thì chuyển sang comment thường.
- **Chế độ nháp**: GitLab draft notes, người dùng bấm "Submit review"; GitHub pull request review ở trạng thái `PENDING`, người dùng bấm "Submit". Thuộc adapter Forge, không thêm động từ vào lõi. Marker ẩn vẫn đọc lại được từ nháp.

## Extension có sẵn

- **Lọc nội dung không phải lỗi**: extension `defect-only`, luật xác định trên `body` (danh sách cụm từ khen/duyệt, Finding không nêu vấn đề). Bật mặc định.
- **Gate**: extension `gate`, mặc định tắt. Luật mẫu: có Finding còn mở trong đường dẫn bảo vệ thì đặt trạng thái `failure`. Trạng thái `success` chỉ đặt khi các kiểm tra xác định (linter, đường dẫn bảo vệ, CI) đạt; LLM không có Finding không đủ để xanh. Nối với branch protection của forge.
- **Steward**: extension `steward`, mặc định tắt ([ADR-11](../adr/0011-steward-in-0-1.md)). Cấu hình:
  - `steward.scope`: `own | assigned | all`; mặc định `own`.
  - `steward.sensitivePaths`: glob; mặc định gồm tệp CI (`.gitlab-ci.yml`, `.github/workflows/**`), script build, lockfile, tệp cấu hình secret.
  - `steward.onSensitive`: `suggest | block | push`; mặc định `suggest`. Ở `suggest`, Patch thành comment đề xuất (GitLab suggestion, GitHub suggested change).
- **Cap**: trần số comment mỗi head, mặc định bật (không có cap thì engine xấu dùng bằng chứng thật vẫn đăng được số comment tùy ý).
- **Bộ ngắt**: tiến trình bọc engine, ngắt sau N lần lỗi liên tiếp.

## Lõi và cấu hình

- **Reconciler**: các bước là ingest → bỏ head cũ → đọc lại comment của bot → giao job → `afterEngine` → lập plan → `beforePublish` → kiểm luật bằng chứng → kiểm tệp nhạy cảm của Patch → đăng/đóng/đặt trạng thái/đẩy → lưu cache.
- **Cấu hình**: `auth.json` ngoài git giữ credential; `settings.json` gộp global + project.
- **Nhật ký**: JSONL append-only ở lớp vỏ, đã che secret ([ADR-9](../adr/0009-audit-log-open.md)).
- **Engine nội bộ**: hook bên trong Native Engine (`beforeToolCall`, `transformContext`…) thuộc engine, không thuộc lõi.

## Eval

- **Eval**:
  - Test double, self-initializing fake.
  - Bộ eval cân bằng 20–50 ca.
  - Kho PR lịch sử, mutation trên diff.
  - Phân tích lỗi (open coding → axial coding) trên 30 trace đầu.
  - LLM chấm điểm đã hiệu chuẩn, có lối thoát `"Unknown"`.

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
