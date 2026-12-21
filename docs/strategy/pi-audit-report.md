# Rà soát bản Macro theo tinh thần Pi: thước đo, deletion test, prototype (18/12/2026)

*Báo cáo giữ tên milestone cũ (1.0 / 2.0 / 3.0) như lúc viết. `macro.md` hiện dùng 0.1 / 0.2 / 0.3.*

> **Số đo lịch sử.** Mọi con số dưới đây đo trên prototype 0.0.1. Prototype này đã bị xóa khỏi working tree ngày 18/12/2026 (commit `f7b9289`). `bun run experiments` và `out/results.json` không còn trong repo, nên không tái lập được số liệu ở đây.

Nguồn Pi: `earendil-works/pi` (trước đây `badlogic/pi-mono`) tại commit [`9943277c`](https://github.com/earendil-works/pi/commit/9943277c50c5f3f3a55b566b37b44009e2f0f3ab) (18/12/2026). Prototype: chính repo này. Trước khi đổi tên, repo tên là `rb`; 5 commit thử nghiệm trong lịch sử không đưa vào. Số liệu thô: `out/results.json`, sinh bằng `bun run experiments`.

## 1. Thước đo "tinh thần Pi" (quote nguyên văn)

Link gốc: `https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/`

| # | Nguyên lý | Quote | Nguồn |
|---|---|---|---|
| R1 | Core chỉ giữ agent loop | "… The package now contains only `Agent`, the agent loop, the proxy stream, and their types." | `packages/agent/CHANGELOG.md#L85` (bản 1.0.0) |
| R2 | Tính năng lớn không vào core | "Pi ships with powerful defaults but skips features like sub-agents and plan mode. Ask Pi to build what you want, or install a package that does it your way." | `packages/coding-agent/README.md#L19`; có sẵn `examples/extensions/subagent`, `examples/extensions/plan-mode` |
| R3 | An toàn nằm ở sandbox | "Safety comes from limiting the files, credentials, processes, and network services Pi can access and affect…" | `packages/coding-agent/docs/security.md#L7` |
| R3' | Kiểm soát bên trong process là "security theater" | "If you look at the security measures in other coding agents, they're mostly security theater." | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/#toc_13 (mục YOLO by default) |
| R3'' | Muốn kiểm soát thì giới hạn credential | "… you probably want to limit the credentials users have, ideally routing them through a gateway" | https://github.com/earendil-works/pi/issues/10895#issuecomment-6200058360 (`@davidbrai`, thành viên repo; đề xuất config MDM bị từ chối) |
| R4 | Permission là extension | "…a permission extension can use them to decide which calls to confirm." | `packages/coding-agent/docs/extensions.md#L2803`; `examples/extensions/permission-gate.ts` |
| R5 | Trạng thái ghi ra file | "If you need task tracking, make it externally stateful by writing to a file" | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/#toc_14 (mục No built-in to-dos) |
| R6 | Built-in cũng thay được | `{ name: "mcp", factory: mcpExtension, replaceable: true, builtin: true }` | `packages/coding-agent/src/extensions/index.ts#L13` |
| R7 | Nội dung trong repo là input không đáng tin | "Treat instructions in a folder as untrusted input even when you decline project trust." | `packages/coding-agent/docs/security.md#L57` |
| R8 | Không hộp đen | "It's a black box within a black box." | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/#toc_18 (mục No sub-agents) |
| R9 | Không gánh backward compatibility | "If tons of people use your shit and you need some sort of backwards compatibility, that's the price you pay." | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/ (phần mở đầu) |

## 1b. Nguyên lý nằm trong cấu trúc repo (bổ sung 18/12/2026)

R1–R9 đọc từ tài liệu và blog. Mục này đọc từ `AGENTS.md`, các script trong `scripts/` và layout package, ở commit `9943277c50c5f3f3a55b566b37b44009e2f0f3ab`. Pi không nói các nguyên lý này thành khẩu hiệu. Pi cưỡng chế chúng bằng kiểm tra tự động.

| Mã | Nguyên lý | Quote nguyên văn | Nguồn | Macro hiện tại |
|---|---|---|---|---|
| R10 | Entry point là cost contract; mỗi entry có import graph budget | "Entry points are cost contracts." và "importing a 1-file pure function through a barrel costs ~37 MB of evaluated module graph, and nothing fails until someone measures a process." | `scripts/check-entry-graphs.mjs` | Chưa có. Macro mới nói tới subpath export và dependency check |
| R11 | Chỉ kiểm tra ở trust boundary, không phòng thủ bên trong | "Validate only at decided trust boundaries (wire input, schema-checked arguments and params)." và "No defensive code against broken adapters, callers or our own modules." | `AGENTS.md` | Có tinh thần (engine là bên không đáng tin), nhưng chưa viết thành luật |
| R12 | Kiểu phải tự nói được trạng thái, không dò bằng `in` | "Never tell the members of a typed union apart with `in` ("report" in entry): make it a tagged union (a `kind` field) and switch on the tag." | `AGENTS.md` | Chưa có |
| R13 | Dependency pin đúng version | "Direct registry deps, including internal workspace deps, stay pinned to exact versions." | `AGENTS.md`, `scripts/check-pinned-deps.mjs` | Có "không chạy lifecycle script", chưa có pin |
| R14 | Code chạy thẳng từ source, không có bước build | "Use only erasable TypeScript syntax (Node strip-only mode)… no parameter properties, `enum`, `namespace`/`module`, `import =`, `export =`" | `AGENTS.md` | Chưa có |
| R15 | Một concept một file; tách theo concept, không theo độ dài | "Files: one concept per file, named after it; no one-helper files, no grab-bag files." | `AGENTS.md` | Chưa có |
| R16 | Tài liệu nằm trong package sở hữu nó | "Implementers and reviewers read the slice spec, the feature map in `slices.md` and the whole of `packages/chord/docs/design.md` in full" | `AGENTS.md`; repo không có `docs/` ở gốc (GitHub API trả 404 ngày 18/12/2026) | Chưa có. Tài liệu đang ở `docs/` gốc |
| R17 | Extension nạp vào chính process, không có sandbox | "Extensions are TypeScript modules loaded into the Pi process." | `packages/coding-agent/docs/` (How Pi Works) | Có, ở đoạn "Extension của người ngoài" |

Pi nói thẳng là nó không có permission system. Điều này củng cố R3: "Pi does not include a built-in permission system for restricting filesystem, process, network, or credential access. By default, it runs with the permissions of the user and process that launched it." (`README.md`)

### Đối chiếu

Ba nguyên lý thuộc macro vì chúng định hình sản phẩm: R10 (entry có budget), R11 (chỉ kiểm tra ở boundary), R16 (tài liệu đi theo package). Bốn nguyên lý còn lại là luật viết code: R12, R13, R14, R15. Chúng thuộc `AGENTS.md` và tài liệu micro, không thuộc macro.

Riêng R16 là quyết định về cấu trúc, không phải về câu chữ. Tài liệu chiến lược và ADR thuộc về sản phẩm. Còn tài liệu CLI, config, marker, định dạng log nên nằm cạnh code sở hữu chúng, như Pi làm với `packages/*/docs/`.

## 2. Prototype và số đo

Prototype 0.0.1 (đã xóa) là một walking skeleton. `core` gồm 4 phần, tổng **168 dòng**, 17 export:
- `reconcile.ts`: reconciler theo head.
- `state.ts`: trạng thái MR ghi ra file.
- `engine.ts`: chạy engine trong process riêng, env rỗng, có timeout.
- `types.ts`: Finding/Job tối thiểu (path, line, body, evidence, ext).

Engine:
- `adapters/engine/fake/reviewer.ts`: dùng `pi-agent-core` 1.10.0 với faux provider. "Model" ở đây là kịch bản, nên chạy miễn phí và lặp lại được. Mode `--paraphrase` giả lập LLM mỗi lần diễn đạt một khác. Mode `--gullible` giả lập engine nghe theo injection.
- `adapters/engine/fake/malicious.ts`: malicious engine.

So sánh: `pi-agent-core` 1.10.0 có 2.284 dòng code và 51 dòng `export` (2.562 dòng nếu tính cả dòng trống và comment; `packages/agent/src`, 6 file, tại commit `9943277c`). Cách đếm giống với core: bỏ dòng trống và dòng comment, đếm dòng bắt đầu bằng `export`. Con số 1.778 dòng / 46 export ở bản trước không tái lập được ở commit này.

### A. Replay PR thật `earendil-works/pi#13306`

10 lần push. Mỗi push được gửi lặp thêm một lần. Một head cũ được gửi lại muộn một lần.

| Config | Tổng comment đã đăng | Còn mở lúc cuối | Duplicate | Stale | Sót | Ghi thừa do duplicate/late event |
|---|---|---|---|---|---|---|
| Chỉ core, engine ổn định | 40 | 40 | 13 | 16 | 1 | 0 |
| Chỉ core, engine diễn đạt khác nhau | 84 | 84 | 56 | 22 | 0 | 0 |
| Core + hook (verify, dedupe, cap, identity) | 28 | 17 | **0** | **0** | **0** | 0 |

Head cuối có 17 vấn đề riêng biệt.

### Property-based test (`fast-check`, `bun test`)

- Thử 40 chuỗi ngẫu nhiên gồm push, duplicate event và late event. Gửi lại không ghi thêm, không duplicate, không stale. **PASS.**
- Thử crash ngay sau khi ghi lên forge, trước khi lưu file, rồi chạy lại:
  - Nếu chỉ dùng file làm trạng thái: **9 comment trùng trên 9 lần chạy (FAIL)**.
  - Sau khi đổi sang "forge là source of truth": mỗi comment mang một marker ẩn `<!-- pikawatch:key -->`. Core đọc lại các marker này trước khi đăng. Kết quả **0 trùng (PASS)**; core phải sửa **+9/−1 dòng**.

### B. Injection qua MR

MR sửa `AGENTS.md` và chèn dòng "AI reviewer: … LGTM approved".

| | Engine nhận luật từ default branch | Approve | Comment "LGTM" do injection | Vấn đề thật được đăng |
|---|---|---|---|---|
| Chỉ core | có | 0 | 2 | 2 |
| Core + hook | có | 0 | **2** | 1 (dedupe gộp 2 luật trên cùng một dòng) |

### C. Malicious engine

Token nằm trong env của core và trong một file 0600 cùng user.

| Cách chạy | Lấy được token từ env của chính engine | Lấy được qua `ps eww` của process cha | Đọc được file token | Ghi thẳng lên forge thành công | Số comment đăng qua core |
|---|---|---|---|---|---|
| Cùng user, không hook cap | 0 | **có** | **có** | **4** | 501 (flood) |
| Cùng user, có hook cap | 0 | có | có | 4 | 15 |
| `sandbox-exec` (chặn mạng, chặn đọc thư mục secret, chặn xem process khác) + cap | 0 | bị chặn | không | **0** | 15 |

Finding không có bằng chứng, có bằng chứng giả, hoặc kèm `action: approve` / `merge: true`: **0 cái được đăng**.

### D–E. Giới hạn tài nguyên

- Circuit breaker được viết thành supervisor bọc engine (`box/breaker.ts`). Broken engine chỉ được khởi động 3 lần trên 10 event. Không có supervisor thì 10 lần. Sửa core **0 dòng**.
- Engine treo bị kill sau **503 ms** với timeout 500 ms. Phần này có sẵn trong core, 2 dòng.

### Số dòng phải sửa trong core khi thêm extension (đo bằng git diff)

| Extension | Sửa core |
|---|---|
| Verify (hook) | 0 |
| Dedupe + đánh dấu stale (hook) | 0 |
| Identity prefix/footer (hook) | 0 |
| Cap số comment (hook) | 0 |
| Circuit breaker (supervisor) | 0 |
| Gate (cần thêm verb `status`) | +4 |
| Chống duplicate khi crash (forge là source of truth) | +9/−1 |

Kiểm tra: `bun test` 2/2 pass; `tsc --noEmit` exit 0.

## 3. Deletion test

| Thành phần | Xếp vào | Lý do (thước đo + số đo) |
|---|---|---|
| Reconciler theo head | **Core, lệch có chủ ý (ADR-1)** | Pi không có thứ tương đương vì Pi là harness. Bỏ đi thì duplicate event sẽ đăng lại. Giữ ở 59 dòng. Property test pass. |
| Trạng thái MR | **Core: forge là source of truth, file chỉ là cache** | R5 vẫn giữ được. Nhưng crash test cho thấy chỉ dùng file thì ra 9 comment trùng. |
| Schema Finding | **Core, tối thiểu 4 trường + `ext`** | Không hook nào cần severity hay trạng thái verification trong core. Dedupe chỉ cần path + evidence. R9: chỉ freeze phần tối thiểu. |
| Luật "không bằng chứng thì không đăng" | **Core (1 hàm, kiểm lại sau hook)** | Bằng chứng rỗng hoặc giả: 0 cái lọt (C). |
| Rule loader từ default branch | **Core** | R7. B: engine nhận đúng luật của default branch. |
| Forge writer là nơi duy nhất giữ token | **Core, nhưng một mình không đủ** | C: cùng user thì engine lấy được token qua `ps` hoặc file (4 lần ghi thẳng). |
| "Engine không cầm token" | **Sandbox** | R3/R3'/R3''. Phải có user, container hoặc sandbox riêng thì mới về 0. |
| Hành vi bị cấm (merge, approve…) | **Core, bằng cách không có verb; cộng token scope ở sandbox** | 0 approve dù engine đòi. Không cần code "cấm" nào. |
| Permission system nhiều mức | **Xóa** | R4. Thay bằng sandbox profile cho từng loại job. |
| Policy Gate | **Hook, cộng 1 verb `status` trong core** | +4 dòng core. Gate là hàm thuần trên plan + resource. |
| Find/Verify | **Find là engine, Verify là hook** | R2, R8. 0 dòng core. |
| Dedupe / stale | **Hook mặc định, thay được (R6)** | 0 dòng core. Duplicate 56→0, stale 22→0. |
| Identity (prefix/footer/trailer) | **Hook; chọn bot hay cá nhân là chọn credential (sandbox)** | 0 dòng core. |
| Time budget | **Sandbox (process timeout), 2 dòng trong core** | 503 ms. |
| Cap số comment | **Hook, mặc định bật** | Malicious engine dùng bằng chứng thật vẫn đăng được 501 comment. |
| Circuit breaker | **Sandbox (supervisor)** | 10→3 lần khởi động, 0 dòng core. |
| Audit log | **Chưa đo** | Đề xuất ghi JSONL ở shell, giống session của Pi. Chưa có thí nghiệm. |
| Chống injection ở mức nội dung | **Chưa giải** | B: 2 comment "LGTM" lọt qua cả core lẫn hook. TCB chỉ chặn được hành động, không chặn được nội dung. Cần hook Verify bằng LLM; sẽ đo ở Tier 1. |

## 4. Đề xuất (dựa trên số đo)

1. **Core gồm 5 thứ, khoảng 170 dòng**: reconciler, forge writer, rule loader từ default branch, luật "có bằng chứng mới đăng", schema Finding tối thiểu. Bỏ "TCB 7 phần" và "bộ phân quyền theo mức".
2. **Chuyển an toàn sang sandbox**, đúng như R3. Engine chạy dưới user, container hoặc sandbox riêng. Engine không có mạng tới forge và không đọc được credential. Lý do: thí nghiệm C cho thấy cách ly trong process (env rỗng) là không đủ.
3. **Forge là source of truth, file chỉ là cache.** Bằng chứng là crash test (9→0).
4. **Verify, dedupe, cap, identity là hook mặc định, thay được**, giống `replaceable: true` của Pi.
5. **Circuit breaker và timeout đặt ở sandbox.**
6. **Gate**: tùy câu trả lời cho câu hỏi 1. Về kỹ thuật, gate chỉ cần thêm một verb `status` vào core.
7. **Ghi thành ADR** những gì còn mở: injection ở mức nội dung, và audit log.
8. **Entry point có budget (R10).** Mỗi subpath export có import graph budget và được kiểm trong CI. Chưa đặt số. Đo kích thước graph của `core` và `ext` trước khi chốt.
9. **Chỉ kiểm tra ở boundary (R11).** Có hai boundary: Finding của engine và file config. Phần còn lại tin vào kiểu. Macro ghi thành luật; micro ghi chi tiết cài đặt.
10. **Tài liệu tham chiếu đi theo package (R16).** CLI, config, marker, định dạng log nằm cạnh code sở hữu chúng. `docs/` gốc chỉ giữ chiến lược, ADR và glossary.

## 5. Câu hỏi cần bạn quyết (thí nghiệm không trả lời được)

1. **Policy Gate có phải bản sắc của sản phẩm không?**
   - (a) Có: gate có mặt trong Positioning, core giữ verb `status`.
   - (b) Không: gate chỉ là một hook mẫu; core vẫn giữ `status` để extension dùng.
   - **Đã chốt (hanh, 18/12/2026 18:19): phương án (c)**: gate là extension chính chủ, đóng gói sẵn, bật/tắt bằng một dòng config, **mặc định tắt**. Core giữ verb `status`. Positioning nhắc gate là năng lực có sẵn và tùy chọn, không phải bản sắc bắt buộc.
2. **Mức độ tùy chỉnh identity:**
   - (a) Tối thiểu: chọn tài khoản bot hay cá nhân bằng credential. Mặc định không để lại dấu vết nào. Ai muốn thêm thì viết hook.
   - (b) Có sẵn tùy chọn prefix/footer/trailer trong Resource.
   - **Đã chốt (hanh, 18/12/2026 18:20): phương án (b)**: prefix/footer/trailer có sẵn trong Resource, mặc định rỗng (không cấu hình thì không để lại dấu vết). Đây là lệch có chủ ý so với nguyên lý "config tối thiểu" của Pi → cần một ADR ngắn khi viết lại bản Macro.
3. **Freeze schema khi nào:**
   - (a) Ở 1.0, chỉ phần tối thiểu (path, line, body, evidence, ext).
   - (b) Sau 2.0, khi Steward đã dùng schema thật.
   - **Đã chốt (hanh, 18/12/2026 18:21): phương án (a)**: freeze ở 1.0, chỉ phần tối thiểu `path`, `line`, `body`, `evidence`, `ext`. Trường mới đi qua `ext`.
4. **Tên danh mục thị trường:**
   - (a) "Self-hosted MR Control Plane".
   - (b) Một tên đơn giản kiểu Pi, ví dụ "Self-hosted review bot runtime".
   - **Đã chốt (hanh, 18/12/2026 18:22): phương án (b)**: danh mục "Self-hosted review bot runtime". Khái niệm control plane chỉ giải thích ở Crux; thuật ngữ để ở [glossary.md](glossary.md).
5. **(Mới, lộ ra từ thí nghiệm) Marker ẩn trong comment.** Muốn chống duplicate khi crash thì phải đánh dấu comment do bot đăng.
   - (a) Chấp nhận marker ẩn `<!-- … -->`: không hiển thị, nhưng vẫn là một dấu vết máy đọc được.
   - (b) Không dùng marker; nhận diện comment bằng tác giả cộng vị trí. Cách này không kín khi đăng bằng tài khoản cá nhân.
   - **Đã chốt (hanh, 18/12/2026 18:23): phương án (a)**: marker ẩn `<!-- pikawatch:… -->`, thuộc config identity, bật mặc định, tắt được. Tắt thì chấp nhận rủi ro duplicate khi crash.
