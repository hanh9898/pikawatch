# Kiến trúc: các gói, phép thử xóa, hợp đồng

*Tách từ `macro.md` Mục 4 ngày 21/12/2026. Đây là bản mô tả đích đến; repo chưa có mã. Khi có mã, tài liệu tham chiếu chuyển vào gói sở hữu nó (R16).*

## Các gói

Pi chia bằng gói, không bằng tầng khái niệm. Mỗi gói có một `package.json`, nên ranh giới bị module system cưỡng chế, không phải quy ước trên giấy. Repo Pi có 12 gói (layout gói ở commit `9943277c`, đọc ngày 18/12/2026; phép đếm chưa ghi trong [`pi-audit-report.md`](../strategy/pi-audit-report.md), cần đo lại): `agent`, `ai`, `coding-agent`, `tui`, `evals`, `schema`, `env`, `mcp`, `durable`, `telemetry`, `chord`, `codemode`.

Pikawatch làm theo cách đó. Mỗi tính năng nằm trong đúng một gói. Lõi không biết mình chạy từ đâu; adapter cắm vào lõi qua hợp đồng; vỏ quyết định cách chạy.

| Gói | Chứa gì | Hợp đồng | Cưỡng chế |
|---|---|---|---|
| `core` | Reconciler theo head, kèm marker; luật bằng chứng; khóa Finding; kiểu `Finding`, `Job`, `Plan`; cổng `ForgeReader`, `ForgeWriter`, `Engine`, `StateStore`, `Hooks` | `reconcile(MrEvent, Deps) → Outcome` | Chỉ import trong `core` và thư viện chuẩn thuần. Cấm `node:fs`, `node:http`, `process.env` |
| `schema` | Finding, Job, Plan, Settings dưới dạng JSON Schema | Máy đọc được | Không import gì. Tài liệu tham chiếu sinh từ đây |
| `ext` | Verify, dedupe và lỗi thời, cap, danh tính, gate, steward, nits | `Hooks`: `afterEngine`, `beforePublish` | Chỉ import `core` và `schema`. Không giữ trạng thái, không gọi mạng. Tắt hết vẫn qua property test |
| `adapters/trigger` | Webhook, CLI, CI runner, phát lại | Sinh `MrEvent` | Chỉ import `core`, `schema`. Không import `ext` hay `app` |
| `adapters/engine` | Harness bọc coding agent có sẵn (Pi qua RPC hoặc print, Claude Code headless), engine giả (trên `pi-agent-core` với faux provider), engine xấu, engine hỏng. Mỗi adapter khai báo tệp cấu hình mà engine tự nạp ([ADR-27](../adr/0027-engine-config-from-default-branch.md)) | `Job → Finding[]`, hoặc `Patch` cho job Steward | Như trên. Không cầm token forge. Engine chạy ngoài tiến trình lõi ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)) |
| `adapters/forge` | GitLab, GitHub, local-git, local-rules, forge giả | `ForgeReader`, `ForgeWriter` ([micro.md](../strategy/micro.md#hợp-đồng)) | Như trên. Token chỉ được nạp vào tiến trình lõi qua adapter này |
| `adapters/store` | Bộ nhớ đệm trạng thái trên tệp | `StateStore` | Như trên. Không phải nguồn sự thật |
| `box` | Hồ sơ hộp Linux, macOS, CI; bộ ngắt tiến trình | argv, không kiểu của lõi | Không import `core`. Chỉ nhận argv |
| `app` | `pikawatch review`, `watch`, `init`, `doctor`; chế độ chạy; máy chủ webhook; nhật ký; chọn provider và đăng nhập | — | Nơi duy nhất đọc cấu hình và biến môi trường |
| `dist` | Script cài, gói npm, image, GitLab CI component, GitHub Action, skill cài đặt (xem [Cách phát hành](../strategy/micro.md#cách-phát-hành)) | — | Không chứa logic |
| `examples` | `settings.json`, `AGENTS.md`, extension mẫu, engine mẫu | — | Dữ liệu, không logic |
| `test` | Fixture, replay, property test, bộ eval | — | Import được mọi thứ. Sản phẩm không được import `test` |
| `docs` | Strategy, ADR, reference, explanation, tutorial, howto | — | Không có mã. Reference sinh từ `schema` và `--help` |

Hai gói đáng chú ý, vì Pi cũng làm vậy: `test` ngang hàng với sản phẩm, không phải phụ lục; `schema` là nguồn sự thật của hợp đồng, không phải tài liệu viết tay.

Ranh giới cưỡng chế bằng ba thứ: subpath export trong `package.json`; một kiểm tra phụ thuộc chạy trong CI; và ngân sách đồ thị import cho mỗi entry (R10), cũng kiểm trong CI. Số ngân sách đặt khi có mã, đo trên `core` và `ext`. Khi cần tách gói thật thì tách sau, không cần trước 0.1.

Extension của người ngoài dùng đúng giao diện `Hook` như bản đóng sẵn: khai báo trong cấu hình, trỏ tới một gói, không phải fork lõi. Hook chạy trong tiến trình lõi, nên extension có quyền ngang lõi: nó đọc được diff, cầm được token và gọi forge trực tiếp được. Không có sandbox cho extension ở mốc nào, giống Pi (R17). Vì vậy danh sách động từ đóng là kỷ luật thiết kế, không phải ranh giới an toàn ([ADR-20](../adr/0020-extensions-are-trusted-code.md)). Cách kiểm soát:
- Chỉ người vận hành cài extension, và ghim phiên bản. Không bao giờ nạp extension từ repo đang được review (R7).
- Extension làm được mọi điều token cho phép. Phạm vi token do người vận hành chọn (R3'').
- Hướng dẫn cài nói rõ cả hai điều trên.

## Phép thử xóa

Mỗi phần phải trả lời: xóa nó đi thì hỏng cái gì. Phần nào không trả lời được thì không thuộc lõi.

| Phần trong lõi | Xóa đi thì | Vì sao vẫn ở lõi |
|---|---|---|
| Reconciler theo head, kèm marker | Sự kiện lặp, đến muộn hay crash sinh comment trùng | Không phần nào khác giữ được tính đúng của chuỗi sự kiện ([ADR-22](../adr/0022-core-test-and-marker.md)) |
| Bên ghi forge | Không còn chỗ đăng, hoặc mỗi adapter tự gọi API ghi của forge | Gom mọi lệnh ghi về một chỗ có danh sách động từ đóng ([ADR-18](../adr/0018-closed-verb-list.md)) |
| Bộ nạp luật | MR sửa luật sẽ đổi được cách bot review chính nó | Luật từ nhánh mặc định là bất biến, không phải tùy chọn |
| Luật bằng chứng | Finding thiếu bằng chứng vẫn đăng được, kể cả từ extension | Phải kiểm sau mọi hook, nên không thể là hook |
| Hợp đồng Finding | Mỗi engine và mỗi extension tự định nghĩa kiểu riêng | Là eo thắt duy nhất giữa engine, extension và forge |

Với extension thì phép thử ngược lại: xóa một extension phải chỉ mất đúng tính năng đó, không mất bất biến nào. Ví dụ: xóa hook dedupe và lỗi thời thì comment lỗi thời không được đóng, nhưng 3 bất biến của lõi vẫn giữ. Extension nào xóa đi mà một bất biến mất theo thì nó đang nằm sai chỗ.

## Hợp đồng đóng băng

Trường của từng hợp đồng ghi ở [micro.md](../strategy/micro.md#hợp-đồng). Bảng này chỉ ghi nơi giữ và lúc đóng băng.

| Hợp đồng | Nơi giữ | Đóng băng | Muốn đổi thì |
|---|---|---|---|
| `Finding` | `schema/finding.json` | trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)) | ADR mới, bump schema |
| `Job` | `schema/job.json` | 0.1 | ADR mới, bump schema |
| `Patch` | `schema/patch.json` | 0.1 | ADR mới, bump schema |
| `Hooks` | `core` (kiểu) | 0.1 | ADR mới |
| `ForgeReader`, `ForgeWriter` | `core` (cổng) | 0.1 | ADR mới |

Ba luật. `schema` là nguồn sự thật: kiểu và tài liệu tham chiếu sinh từ đó, không viết tay hai lần. Đổi hợp đồng đã đóng băng phải có ADR mới. `exports` liệt kê tay từng entry, không dùng wildcard.
