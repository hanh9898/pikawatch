# Mô hình đối tượng và cây thư mục

*Tách từ `macro.md`. Đây là bản mô tả đích đến, không phải trạng thái hiện tại.*

> **Cây đích.** Repo hiện chỉ có tài liệu; mọi thư mục mã dưới đây là thiết kế cho 0.1.

## D.1. Đối tượng lúc chạy

| Nhóm | Đối tượng | Trường hoặc phương thức | Gói |
|---|---|---|---|
| Dữ liệu | `MrEvent` | `repo, mr, head, base` | `core` |
| Dữ liệu | `Job` | trường ở [micro.md](../strategy/micro.md#hợp-đồng); không có token | `core` |
| Dữ liệu | `Finding` | trường ở [micro.md](../strategy/micro.md#hợp-đồng); đóng băng trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)) | `core` |
| Dữ liệu | `FindingKey` | 16 ký tự đầu sha256(path, range, body) | `core` |
| Dữ liệu | `Published` | `key, commentId, head, finding, open` | `core` |
| Dữ liệu | `MrState` | `lastHead, published[]`; cache, forge là nguồn sự thật | `core` |
| Dữ liệu | `Plan` | `post[], resolve[], status?` | `core` |
| Dữ liệu | `Outcome` | `posted, resolved` hoặc `skipped` | `core` |
| Dữ liệu | `Deps` | `reader, writer, store, engine, hooks, resources, rulesPath, marker`; vỏ dựng | `core` nhận, `app` dựng |
| Dữ liệu | `Settings`, `Identity` | luật, ngưỡng, extension bật/tắt; `account, publish, prefix, footer, trailers, marker` | `schema` |
| Dữ liệu | `RunMode`, `TrustLevel` | `local, watch, ci, webhook`; `operator, external` ([ADR-15](../adr/0015-two-trust-levels.md)) | `app` |
| Dữ liệu | `BoxProfile`, `EngineSpec` | quyền theo loại job; `cmd, wrap, timeoutMs` | `box` |
| Hàm lõi | `reconcile` | `(MrEvent, Deps) → Outcome` | `core` |
| Hàm lõi | `hasEvidence`, `keyOf` | luật bằng chứng; danh tính Finding | `core` |
| Hàm adapter | `runEngine` | chạy engine trong tiến trình riêng, env rỗng, timeout | `adapters/engine` |
| Hợp đồng | `Trigger` | nguồn → luồng `MrEvent` | `adapters/trigger` |
| Hợp đồng | `Engine` | `Job → Finding[]`, hoặc `Patch` cho job Steward; tiến trình riêng; chi tiết ở [micro.md](../strategy/micro.md#hợp-đồng) | `adapters/engine` |
| Hợp đồng | `ForgeReader` | phương thức và năng lực khai báo ở [micro.md](../strategy/micro.md#hợp-đồng) | `adapters/forge` |
| Hợp đồng | `ForgeWriter` | danh sách động từ đóng ([ADR-18](../adr/0018-closed-verb-list.md)), ở [micro.md](../strategy/micro.md#hợp-đồng) | `adapters/forge`; token chỉ nằm trong tiến trình lõi |
| Hợp đồng | `Hooks`, `HookCtx` | điểm cắm và ngữ cảnh ở [micro.md](../strategy/micro.md#hợp-đồng) | `core` định nghĩa, `ext` cài đặt |
| Extension | `verify, dedupe, cap, identity, nits` | bật mặc định | `ext` |
| Extension | `gate, steward` | tắt mặc định | `ext` |

## D.2. Loại tệp trong repo

| Loại | Đối tượng | Đóng băng ở 0.1? |
|---|---|---|
| Mã lõi | `core/` | Chỉ kiểu công khai |
| Mã biên | `adapters/`, `ext/` | Giữ giao diện, cài đặt đổi được |
| Mã vỏ | `app/` | Không |
| Hợp đồng máy đọc | `schema/` (Finding, Job, Settings) | **Có**, trừ Finding: đóng băng trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)) |
| Tài liệu hợp đồng | `docs/reference/contract/` | **Có** |
| Tài liệu tham chiếu | `docs/reference/` (lệnh, cấu hình, biến môi trường, khóa `ext`, marker, nhật ký, hồ sơ hộp) | Không; phần lệnh và cấu hình sinh từ code và schema |
| Tài liệu giải thích | `docs/explanation/` (cách chạy, mô hình an toàn, dữ liệu đi đâu, giới hạn) | Không |
| Tài liệu bắt đầu | `docs/tutorial/` (3 nấc) | Không |
| Tài liệu làm việc cụ thể | `docs/howto/` (forge, engine, viết luật, viết extension, viết adapter, thử luật, nâng cấp, xử lý sự cố) | Không |
| Tài liệu quyết định | `docs/strategy/` (macro, micro, glossary), `docs/adr/` | ADR chỉ thêm |
| Tài liệu dự án | `README`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md` | CHANGELOG chỉ thêm |
| Tệp cho agent | `llms.txt`, `AGENTS.md`, `CLAUDE.md`, `.agents/skills/`, `dist/skills/pikawatch-setup/` (xem D.4) | Không |
| Mẫu cấu hình | `examples/settings.json`, `examples/AGENTS.md`, `box/` | Không |
| Mẫu đóng gói | `dist/` | Không |
| Ví dụ | `examples/ext/`, `examples/engine/` | Không |
| Kiểm chứng | `test/` | Dữ liệu đã ghi chỉ thêm |

`schema/` là nguồn sự thật của hợp đồng: `core/` kiểm theo schema, `docs/reference/contract/` dẫn tới schema. Mỗi chỗ code lệch Pi trỏ tới một ADR.

Tài liệu chia theo 4 loại của Diátaxis (bắt đầu, làm việc cụ thể, tham chiếu, giải thích), khoảng 30 tệp. Pi có 45 tệp chỉ riêng `packages/coding-agent/docs` (đếm ở commit `9943277c`), phần lớn cho TUI, theme, phím tắt và provider; sản phẩm này không có các bề mặt đó nên ít hơn. Ba luật giữ tài liệu không lệch code:
- `reference/cli.md` sinh từ `pikawatch --help`; `reference/config.md` sinh từ `schema/settings.json`. Không viết tay.
- Mỗi đoạn lệnh trong `tutorial/` chạy được trong Tầng 0 với engine và forge giả.
- Kiểm link nội bộ trong CI của repo.

| Tệp | Tương đương ở Pi | Vì sao cần |
|---|---|---|
| `explanation/how-it-works.md` | `how-pi-works.md` | Các gói và vòng reconcile |
| `explanation/security-model.md` | `security.md` | Hộp ngoài, nháp, giới hạn bảo đảm |
| `explanation/data-flow.md` | không có | Diff đi tới đâu, cái gì lưu ở đâu; người tự host hỏi đầu tiên |
| `explanation/limitations.md` | rải trong `security.md` | Injection không hứa chặn; các đánh đổi |
| `tutorial/quickstart.md`, `first-ci.md`, `webhook.md` | `quickstart.md` | 3 nấc |
| `howto/forge-gitlab.md`, `forge-github.md` | không có | Token quyền tối thiểu, webhook, fork |
| `howto/engines.md` | `providers.md`, `models.md` | Chọn engine, model nội bộ, ghim phiên bản |
| `howto/writing-rules.md` | `skills.md`, `prompt-templates.md` | Giá trị nằm ở luật; viết luật có bằng chứng |
| `howto/testing-rules.md` | không có | `--rules`, phát lại, eval |
| `howto/writing-extensions.md` | `extensions.md` | Hook, ví dụ |
| `howto/writing-adapters.md` | `custom-provider.md`, `sdk.md` | Port Trigger, Engine, Forge |
| `howto/upgrading.md` | `CHANGELOG.md` | Phá tương thích, nâng engine |
| `howto/troubleshooting.md` | không có | `pikawatch doctor`, lỗi thường gặp |
| `reference/cli.md`, `config.md`, `env-vars.md` | `cli.md`, `settings.md`, `environment-variables.md` | Sinh tự động |
| `reference/contract/*` | `session-format.md`, `rpc.md` | Hợp đồng đóng băng |
| `reference/ext-keys.md`, `marker.md`, `log-format.md`, `box-profiles.md` | `json.md`, `containerization.md` | Quy ước và định dạng |

## D.3. Cây thư mục

```
pikawatch/
├─ core/            reconcile, evidence, key, types, cổng (port)
├─ schema/          finding.json, job.json, settings.json
├─ adapters/
│  ├─ trigger/      webhook, cli, ci, replay
│  ├─ engine/       native-pi, harness-claude-code, fake, run-engine
│  ├─ forge/        gitlab, github, local-git, local-rules, fake
│  └─ store/        file-cache
├─ ext/             verify, dedupe, cap, identity, nits, gate, steward
├─ app/             cli (review, init, doctor), webhook-server, run-mode, log
├─ box/             linux-container, macos-sandbox, ci
├─ dist/            image/, ci/gitlab-component/, ci/github-action/, skills/pikawatch-setup/
├─ examples/        settings.json, AGENTS.md, ext/, engine/
├─ test/            fixtures/, replay/, property/, eval/
├─ README.md, LICENSE, CONTRIBUTING.md, SECURITY.md, CHANGELOG.md
├─ llms.txt, AGENTS.md, CLAUDE.md
├─ package.json, lockfile, tsconfig.json, biome.json, .editorconfig, .gitignore, .gitattributes
├─ .github/
│  ├─ workflows/    ci.yml, release.yml, review.yml (dogfood), pr-gate.yml
│  ├─ ISSUE_TEMPLATE/  bug.yml, feature.yml, config.yml
│  ├─ PULL_REQUEST_TEMPLATE.md, CODEOWNERS, dependabot.yml
├─ .gitlab-ci.yml   chỉ cho bản mirror trên GitLab demo (dogfood forge thứ hai)
├─ .agents/skills/  add-forge-adapter, add-engine, release
├─ .pikawatch/             settings.json để bot tự review repo này
└─ docs/
   ├─ index.md
   ├─ strategy/     macro, micro, glossary, pi-audit-report
   ├─ adr/          README, 0001…0010
   ├─ explanation/  how-it-works, security-model, data-flow, limitations
   ├─ tutorial/     quickstart, first-ci, webhook
   ├─ howto/        forge-gitlab, forge-github, engines, writing-rules, testing-rules,
   │                writing-extensions, writing-adapters, upgrading, troubleshooting
   └─ reference/    cli*, config*, env-vars, ext-keys, marker, log-format, box-profiles,
                    contract/ (finding, job, hooks, forge-verbs)        * sinh tự động
```

## D.4. Tệp cho agent

Hai nhóm người đọc là agent: agent **sửa repo này** (người đóng góp dùng coding agent) và agent **cài bot vào repo khác** (người dùng nhờ agent cài hộ). Mỗi nhóm một điểm vào, không chép nội dung giữa các tệp.

| Tệp | Agent nào đọc | Nội dung | Tương đương ở Pi (`9943277c`) |
|---|---|---|---|
| `llms.txt` | Mọi agent, kể cả agent không clone repo | Mô tả 2 dòng, rồi danh sách link: quickstart, cấu hình, hợp đồng, viết luật, mô hình an toàn, skill cài đặt. Theo chuẩn llmstxt.org | Không có |
| `AGENTS.md` | Agent sửa repo này | Hiện tại: quy ước tài liệu, kiểm liên kết, ADR chỉ thêm, CHANGELOG. Khi có mã ở 0.1 thì thêm lệnh build, test và luật gói (sửa `core` phải có số đo và ADR; extension không sửa lõi). **Cũng là luật review khi bot tự review repo này** | `AGENTS.md` ở gốc |
| `CLAUDE.md` | Claude Code | Một dòng `@AGENTS.md` để nạp lại, không chép | Không có |
| `.agents/skills/*/SKILL.md` | Agent sửa repo này | Quy trình lặp lại: thêm adapter forge, thêm engine, phát hành | `.pi/skills/` (`add-llm-provider.md`…) |
| `dist/skills/pikawatch-setup/` | Agent cài bot vào repo khác | `SKILL.md` ngắn + `scripts/` + `references/`. Các bước: `pikawatch init --dry-run` → giữ CI và cấu hình sẵn có → `pikawatch init` → `pikawatch doctor` → `pikawatch review` một MR ở chế độ nháp. Phát hành cùng gói, theo chuẩn Agent Skills | Không có |
| `.pikawatch/settings.json` | Chính bot | Bot review MR của repo này bằng `AGENTS.md` ở nhánh mặc định | `.pi/` (Pi dùng chính Pi khi phát triển) |
| `examples/AGENTS.md` | Người dùng | Luật review mẫu cho repo đích | Không có |

Trùng tên có chủ ý: ở repo đích, bot đọc luật review từ `AGENTS.md` (đổi được bằng `rulesPath`), tức là dùng lại tệp người dùng đã viết cho coding agent. Nhờ vậy luật code và luật review ở cùng một chỗ. Muốn tách thì đặt `rulesPath` sang tệp khác.

## D.5. Chuẩn repo open source và dogfood

Đối chiếu với bộ tệp cộng đồng của GitHub và với repo Pi (`9943277c`). Cột thứ hai là đích của 0.1: repo hiện chưa có CI và chưa có mã; chỉ có hai workflow Claude Code Action (`claude-review.yml`, `claude.yml`) dùng tạm cho review cho tới khi pikawatch tự review được.

| Hạng mục | Đích của pikawatch | Pi | Ghi chú |
|---|---|---|---|
| `README`, `LICENSE`, `CONTRIBUTING`, `SECURITY` | Có | Có (MIT) | License mặc định MIT như Pi; Apache-2.0 nếu muốn điều khoản bằng sáng chế. **hanh chốt.** |
| `CODE_OF_CONDUCT`, `SUPPORT` | Thêm khi có người đóng góp ngoài | Không có | Một người làm thì chưa cần |
| Mẫu issue và PR, `CODEOWNERS` | Có | Có mẫu issue | |
| CI của chính repo | `ci.yml`: typecheck, lint, Tầng 0, kiểm link docs, sinh lại `reference/` và báo lệch | `ci.yml` | Khác `dist/ci/`: đó là mẫu cho người dùng |
| Lọc người đóng góp | `pr-gate.yml` chỉ đọc API, không checkout code PR | `pr-gate.yml`, `APPROVED_CONTRIBUTORS` | |
| Phát hành | Tag semver, CHANGELOG, gói npm có provenance, image có ký và SBOM | Có release workflow | Sản phẩm an toàn tự host nên chuỗi cung ứng phải kiểm được |
| Cập nhật phụ thuộc | `dependabot.yml`; engine ghim phiên bản, nâng qua phát lại | `npm-audit.yml` | |
| Một gói hay nhiều gói | **Một gói** với đường xuất con (`pikawatch/core`, `pikawatch/ext`, `pikawatch/adapters`) | Monorepo `packages/*` | Pi có 12 thư mục trong `packages/` vì có nhiều sản phẩm; tách khi có người cần cài riêng lõi |

**Dogfood**: repo tự review PR của chính nó bằng `.github/workflows/review.yml` và `.pikawatch/settings.json`.
- **Chạy bản đã phát hành, không chạy code của PR.** Workflow gọi action hoặc image theo tag đã phát hành, không gọi `./dist/...` từ nhánh PR. Nếu không, một PR sửa chính bot sẽ tự đổi được người review mình. Code của PR được kiểm bằng Tầng 0 trong `ci.yml`.
- **Luật từ nhánh mặc định**: `AGENTS.md` của repo, đúng ADR-3.
- **PR từ fork**: CI của GitHub cho token chỉ đọc và không có secret ([micro](../strategy/micro.md)), tức là không có cả khóa API của model, nên bot không chạy trong CI cho fork. Maintainer chạy nấc 0 (`pikawatch review <link PR>`, ra nháp) hoặc nấc 2 (webhook trên máy chủ riêng). Không dùng sự kiện chạy với quyền repo gốc trên code của fork.
- **Forge thứ hai**: mirror sang GitLab demo, `.gitlab-ci.yml` chạy cùng image để dogfood adapter GitLab.
- **Số đo dogfood**: tỉ lệ comment được sửa theo, tỉ lệ comment bị đóng không sửa, số comment trùng. Đây là nguồn trace thật đầu tiên cho Tầng 1.
