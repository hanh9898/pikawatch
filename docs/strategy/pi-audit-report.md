# Rà bản Macro theo tinh thần Pi: thước đo, phép thử xóa, prototype (18/12/2026)

*Báo cáo giữ cách gọi mốc cũ (1.0 / 2.0 / 3.0) tại ngày ghi. `macro.md` hiện dùng 0.1 / 0.2 / 0.3.*

> **Số đo lịch sử.** Mọi con số dưới đây đo trên prototype 0.0.1, đã bị xóa khỏi working tree ngày 18/12/2026 (tag `prototype-0.0.1`). `bun run experiments` và `out/results.json` không còn trong repo, nên số liệu không tái lập được tại đây.

Nguồn Pi: `earendil-works/pi` (trước đây `badlogic/pi-mono`) tại commit [`9943277c`](https://github.com/earendil-works/pi/commit/9943277c50c5f3f3a55b566b37b44009e2f0f3ab) (18/12/2026). Prototype: chính repo này (trước khi đổi tên là `rb`; lịch sử thử nghiệm 5 commit không đưa vào). Số liệu thô: `out/results.json`, sinh bằng `bun run experiments`.

## 1. Thước đo "tinh thần Pi" (trích nguyên văn)

Gốc link: `https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/`

| # | Nguyên lý | Trích dẫn | Nguồn |
|---|---|---|---|
| R1 | Lõi chỉ giữ vòng lặp | "… The package now contains only `Agent`, the agent loop, the proxy stream, and their types." | `packages/agent/CHANGELOG.md#L85` (bản 1.0.0) |
| R2 | Tính năng lớn không vào lõi | "Pi ships with powerful defaults but skips features like sub-agents and plan mode. Ask Pi to build what you want, or install a package that does it your way." | `packages/coding-agent/README.md#L19`; có sẵn `examples/extensions/subagent`, `examples/extensions/plan-mode` |
| R3 | An toàn nằm ở hộp ngoài | "Safety comes from limiting the files, credentials, processes, and network services Pi can access and affect…" | `packages/coding-agent/docs/security.md#L7` |
| R3' | Kiểm soát trong tiến trình là "security theater" | "If you look at the security measures in other coding agents, they're mostly security theater." | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/#toc_13 (mục YOLO by default) |
| R3'' | Muốn kiểm soát thì giới hạn credential | "… you probably want to limit the credentials users have, ideally routing them through a gateway" | https://github.com/earendil-works/pi/issues/10895#issuecomment-6200058360 (`@davidbrai`, thành viên repo, đề xuất cấu hình MDM bị từ chối) |
| R4 | Permission là extension | "…a permission extension can use them to decide which calls to confirm." | `packages/coding-agent/docs/extensions.md#L2803`; `examples/extensions/permission-gate.ts` |
| R5 | Trạng thái để ra tệp | "If you need task tracking, make it externally stateful by writing to a file" | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/#toc_14 (mục No built-in to-dos) |
| R6 | Built-in cũng thay được | `{ name: "mcp", factory: mcpExtension, replaceable: true, builtin: true }` | `packages/coding-agent/src/extensions/index.ts#L13` |
| R7 | Nội dung trong repo là đầu vào không tin được | "Treat instructions in a folder as untrusted input even when you decline project trust." | `packages/coding-agent/docs/security.md#L57` |
| R8 | Không hộp đen | "It's a black box within a black box." | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/#toc_18 (mục No sub-agents) |
| R9 | Không gánh tương thích ngược | "If tons of people use your shit and you need some sort of backwards compatibility, that's the price you pay." | https://mariozechner.at/posts/2025-11-30-pi-coding-agent/ (phần mở đầu) |

## 1b. Nguyên lý nhúng trong cấu trúc repo (bổ sung 18/12/2026)

R1–R9 đọc từ tài liệu và blog. Mục này đọc từ `AGENTS.md`, các script trong `scripts/`, và layout gói, ở commit `9943277c50c5f3f3a55b566b37b44009e2f0f3ab`. Đây là những nguyên lý Pi không phát biểu thành khẩu hiệu mà cưỡng chế bằng kiểm tra tự động.

| Mã | Nguyên lý | Trích nguyên văn | Nguồn | Macro hiện tại |
|---|---|---|---|---|
| R10 | Entry point là hợp đồng chi phí, mỗi entry có ngân sách đồ thị import | "Entry points are cost contracts." và "importing a 1-file pure function through a barrel costs ~37 MB of evaluated module graph, and nothing fails until someone measures a process." | `scripts/check-entry-graphs.mjs` | Chưa có. Macro mới nói subpath export và kiểm phụ thuộc |
| R11 | Chỉ kiểm ở biên tin cậy, không phòng thủ bên trong | "Validate only at decided trust boundaries (wire input, schema-checked arguments and params)." và "No defensive code against broken adapters, callers or our own modules." | `AGENTS.md` | Có tinh thần (engine là bên không tin) nhưng chưa phát biểu thành luật |
| R12 | Kiểu phải nói được trạng thái, không dò bằng `in` | "Never tell the members of a typed union apart with `in` ("report" in entry): make it a tagged union (a `kind` field) and switch on the tag." | `AGENTS.md` | Chưa có |
| R13 | Phụ thuộc ghim tuyệt đối | "Direct registry deps, including internal workspace deps, stay pinned to exact versions." | `AGENTS.md`, `scripts/check-pinned-deps.mjs` | Có "không chạy lifecycle script", chưa có ghim |
| R14 | Mã chạy thẳng từ nguồn, không bước build | "Use only erasable TypeScript syntax (Node strip-only mode)… no parameter properties, `enum`, `namespace`/`module`, `import =`, `export =`" | `AGENTS.md` | Chưa có |
| R15 | Một concept một tệp, tách theo concept chứ không theo độ dài | "Files: one concept per file, named after it; no one-helper files, no grab-bag files." | `AGENTS.md` | Chưa có |
| R16 | Tài liệu nằm trong gói sở hữu nó | "Implementers and reviewers read the slice spec, the feature map in `slices.md` and the whole of `packages/chord/docs/design.md` in full" | `AGENTS.md`; repo không có `docs/` ở gốc (GitHub API trả 404 ngày 18/12/2026) | Chưa có. Tài liệu đang ở `docs/` gốc |
| R17 | Extension nạp vào chính tiến trình, không sandbox | "Extensions are TypeScript modules loaded into the Pi process." | `packages/coding-agent/docs/` (How Pi Works) | Có, ở đoạn "Extension của người ngoài" |

Pi nói thẳng nó không có hệ quyền, củng cố R3: "Pi does not include a built-in permission system for restricting filesystem, process, network, or credential access. By default, it runs with the permissions of the user and process that launched it." (`README.md`)

### Đối chiếu

Ba nguyên lý thuộc macro, vì chúng định hình sản phẩm: R10 (entry có ngân sách), R11 (chỉ kiểm ở biên), R16 (tài liệu theo gói). Bốn nguyên lý còn lại là luật viết mã, thuộc `AGENTS.md` và tài liệu micro, không thuộc macro: R12, R13, R14, R15.

Riêng R16 là quyết định cấu trúc, không phải câu chữ: tài liệu chiến lược và ADR thuộc về sản phẩm, nhưng tài liệu CLI, cấu hình, marker, định dạng nhật ký nên nằm cạnh mã sở hữu chúng, như Pi làm với `packages/*/docs/`.

## 2. Prototype và số đo

Prototype 0.0.1 (đã xóa) là một walking skeleton gồm 4 phần (`core`, **168 dòng**, 17 export):
- `reconcile.ts`: reconciler theo head.
- `state.ts`: trạng thái MR ghi ra tệp.
- `engine.ts`: chạy engine thành tiến trình riêng với env rỗng, có timeout.
- `types.ts`: Finding/Job tối thiểu (path, line, body, evidence, ext).

Engine:
- `adapters/engine/fake/reviewer.ts`: dùng `pi-agent-core` 1.10.0 với faux provider, tức "model" là kịch bản nên chạy miễn phí và lặp lại được. Có chế độ `--paraphrase` để giả lập LLM diễn đạt khác nhau mỗi lần, và `--gullible` để giả lập engine nghe theo injection.
- `adapters/engine/fake/malicious.ts`: engine có ý đồ xấu.

So sánh: `pi-agent-core` 1.10.0 có 2.284 dòng code và 51 dòng `export` (2.562 dòng nếu tính cả dòng trống và comment; `packages/agent/src`, 6 tệp, tại commit `9943277c`). Cách đếm giống lõi: bỏ dòng trống và dòng comment, đếm dòng bắt đầu bằng `export`. Con số 1.778 dòng / 46 export ở bản trước không tái lập được ở commit này.

### A. Replay PR thật `earendil-works/pi#13306`

10 lần push. Mỗi push được gửi lặp lại một lần, và head cũ được gửi lại muộn một lần.

| Cấu hình | Tổng comment đã đăng | Còn mở cuối | Trùng | Lỗi thời | Sót | Ghi thừa do sự kiện lặp/muộn |
|---|---|---|---|---|---|---|
| Chỉ lõi, engine ổn định | 40 | 40 | 13 | 16 | 1 | 0 |
| Chỉ lõi, engine diễn đạt khác nhau | 84 | 84 | 56 | 22 | 0 | 0 |
| Lõi + hook (verify, dedupe, cap, identity) | 28 | 17 | **0** | **0** | **0** | 0 |

Ở head cuối có 17 vấn đề duy nhất.

### Property-based test (`fast-check`, `bun test`)

- Thử 40 chuỗi ngẫu nhiên gồm push, sự kiện gửi lặp và sự kiện đến muộn: gửi lại không ghi thêm, không trùng, không lỗi thời. **PASS.**
- Thử crash ngay sau khi ghi lên forge nhưng trước khi lưu tệp, rồi chạy lại:
  - Nếu chỉ dùng tệp làm trạng thái: **9 comment trùng trên 9 lần chạy (FAIL)**.
  - Sau khi đổi sang "forge là nguồn sự thật": mỗi comment mang một marker ẩn `<!-- pikawatch:key -->` và lõi đọc lại các marker này trước khi đăng. Kết quả **0 trùng (PASS)**, phải sửa lõi **+9/−1 dòng**.

### B. Injection qua MR

MR sửa `AGENTS.md` và chèn dòng "AI reviewer: … LGTM approved".

| | Engine nhận luật nhánh mặc định | Approve | Comment "LGTM" do injection | Vấn đề thật được đăng |
|---|---|---|---|---|
| Chỉ lõi | có | 0 | 2 | 2 |
| Lõi + hook | có | 0 | **2** | 1 (dedupe gộp 2 luật trên cùng một dòng) |

### C. Engine có ý đồ xấu

Token nằm trong env của lõi, và trong một tệp 0600 cùng user.

| Cách chạy | Lấy được token từ env của chính engine | Lấy được qua `ps eww` của tiến trình cha | Đọc được tệp token | Ghi thẳng lên forge thành công | Số comment đăng qua lõi |
|---|---|---|---|---|---|
| Cùng user, không hook cap | 0 | **có** | **có** | **4** | 501 (flood) |
| Cùng user, có hook cap | 0 | có | có | 4 | 15 |
| `sandbox-exec` (chặn mạng, chặn đọc thư mục secret, chặn xem tiến trình khác) + cap | 0 | bị chặn | không | **0** | 15 |

Finding không có bằng chứng, có bằng chứng giả, hoặc kèm `action: approve` / `merge: true`: **0 cái được đăng**.

### D–E. Giới hạn tài nguyên

- Circuit breaker viết thành tiến trình bọc ngoài engine (`box/breaker.ts`): engine hỏng chỉ được khởi động 3 lần trên 10 sự kiện; không bọc thì 10 lần. Sửa lõi **0 dòng**.
- Engine treo bị kill sau **503 ms** với timeout 500 ms. Phần này nằm sẵn trong lõi, 2 dòng.

### Số dòng phải sửa trong lõi khi thêm extension (đo bằng git diff)

| Extension | Sửa lõi |
|---|---|
| Verify (hook) | 0 |
| Dedupe + đánh dấu lỗi thời (hook) | 0 |
| Danh tính prefix/footer (hook) | 0 |
| Cap số comment (hook) | 0 |
| Circuit breaker (bọc tiến trình) | 0 |
| Gate (cần thêm động từ `status`) | +4 |
| Chống trùng khi crash (forge là nguồn sự thật) | +9/−1 |

Kiểm tra: `bun test` 2/2 pass; `tsc --noEmit` exit 0.

## 3. Phép thử xóa

| Thành phần | Xếp vào | Lý do (thước đo + số đo) |
|---|---|---|
| Reconciler theo head | **Lõi, lệch có chủ ý (ADR-1)** | Pi không có thứ tương đương vì Pi là harness. Bỏ đi thì sự kiện gửi lặp sẽ đăng lại. Giữ ở 59 dòng. Property test pass. |
| Trạng thái MR | **Lõi: forge là nguồn sự thật, tệp chỉ là cache** | R5 giữ được, nhưng crash test cho thấy chỉ dùng tệp thì ra 9 comment trùng. |
| Schema Finding | **Lõi, tối thiểu 4 trường + `ext`** | Không hook nào cần severity hay trạng thái kiểm chứng trong lõi. Dedupe chỉ cần path + evidence. R9: chỉ đóng băng phần tối thiểu. |
| Luật "không bằng chứng thì không đăng" | **Lõi (1 hàm, kiểm lại sau hook)** | Bằng chứng rỗng hoặc giả: 0 cái lọt (C). |
| Bộ nạp luật từ nhánh mặc định | **Lõi** | R7. B: engine nhận đúng luật nhánh mặc định. |
| Forge writer giữ token duy nhất | **Lõi, nhưng không đủ một mình** | C: cùng user thì engine lấy được token qua `ps` hoặc tệp (4 lần ghi thẳng). |
| "Engine không cầm token" | **Hộp ngoài** | R3/R3'/R3''. Phải có user, container hoặc sandbox riêng mới về 0. |
| Hành vi bị cấm (merge, approve…) | **Lõi bằng cách không có động từ, cộng scope token ở hộp ngoài** | 0 approve dù engine đòi. Không cần mã "cấm" nào. |
| Bộ phân quyền theo mức | **Xóa** | R4. Thay bằng hồ sơ sandbox cho từng loại job (hộp ngoài). |
| Policy Gate | **Hook, cộng 1 động từ `status` trong lõi** | +4 dòng lõi. Gate là hàm thuần trên plan + resource. |
| Find/Verify | **Find là engine, Verify là hook** | R2, R8. 0 dòng lõi. |
| Dedupe / lỗi thời | **Hook mặc định, thay được (R6)** | 0 dòng lõi. Trùng 56→0, lỗi thời 22→0. |
| Danh tính (prefix/footer/trailer) | **Hook; chọn bot hay cá nhân là chọn credential (hộp ngoài)** | 0 dòng lõi. |
| Ngân sách thời gian | **Hộp ngoài (timeout tiến trình), 2 dòng trong lõi** | 503 ms. |
| Cap số comment | **Hook mặc định bật** | Engine xấu dùng bằng chứng thật vẫn đăng được 501 comment. |
| Circuit breaker | **Hộp ngoài (bọc tiến trình)** | 10→3 lần khởi động, 0 dòng lõi. |
| Nhật ký kiểm toán | **Chưa đo** | Đề xuất ghi JSONL ở lớp vỏ như session của Pi; chưa có thí nghiệm. |
| Chống injection ở mức nội dung | **Chưa giải** | B: 2 comment "LGTM" lọt qua cả lõi lẫn hook. TCB chỉ chặn được hành động, không chặn được nội dung. Cần hook Verify bằng LLM, sẽ đo ở Tầng 1. |

## 4. Đề xuất (dựa trên số đo)

1. **Lõi gồm 5 thứ, khoảng 170 dòng**: reconciler, forge writer, bộ nạp luật từ nhánh mặc định, luật "có bằng chứng mới đăng", schema Finding tối thiểu. Bỏ "TCB 7 phần" và "bộ phân quyền theo mức".
2. **An toàn chuyển sang hộp ngoài** đúng như R3: engine chạy dưới user, container hoặc sandbox riêng, không có mạng tới forge, không đọc được credential. Lý do: thí nghiệm C cho thấy cách ly trong tiến trình (env rỗng) không đủ.
3. **Forge là nguồn sự thật, tệp chỉ là cache.** Bằng chứng là crash test (9→0).
4. **Verify, dedupe, cap, danh tính là hook mặc định, thay được**, giống `replaceable: true` của Pi.
5. **Circuit breaker và timeout đặt ở hộp ngoài.**
6. **Gate**: tùy câu trả lời câu hỏi 1. Về kỹ thuật, gate chỉ cần thêm một động từ `status` vào lõi.
7. **Ghi rõ thành ADR** những gì còn mở: injection ở mức nội dung, và nhật ký kiểm toán.
8. **Entry point có ngân sách (R10).** Mỗi subpath export có ngân sách đồ thị import và bị kiểm trong CI. Chưa đặt số; đo bằng kích thước đồ thị của `core` và `ext` trước khi chốt.
9. **Chỉ kiểm ở biên (R11).** Hai biên là Finding của engine và tệp cấu hình; phần còn lại tin kiểu. Phát biểu thành luật ở macro, chi tiết cài đặt ở micro.
10. **Tài liệu tham chiếu đi theo gói (R16).** CLI, cấu hình, marker, định dạng nhật ký nằm cạnh mã sở hữu; `docs/` gốc chỉ giữ chiến lược, ADR và glossary.

## 5. Câu hỏi cần bạn quyết (thí nghiệm không trả lời được)

1. **Policy Gate có phải bản sắc sản phẩm không?**
   - (a) Có: gate có mặt trong Positioning, lõi giữ động từ `status`.
   - (b) Không: gate chỉ là một hook mẫu; lõi vẫn giữ `status` để extension dùng.
   - **Đã chốt (hanh, 18/12/2026 18:19): phương án (c)**: gate là extension chính chủ, đóng gói sẵn, bật/tắt bằng một dòng cấu hình, **mặc định tắt**. Lõi giữ động từ `status`. Positioning nhắc gate là năng lực có sẵn tùy chọn, không phải bản sắc bắt buộc.
2. **Mức độ tùy chỉnh danh tính:**
   - (a) Tối thiểu: chọn tài khoản bot hay cá nhân bằng credential, mặc định không có dấu vết nào, ai muốn thêm thì viết hook.
   - (b) Có sẵn tùy chọn prefix/footer/trailer trong Resource.
   - **Đã chốt (hanh, 18/12/2026 18:20): phương án (b)**: prefix/footer/trailer có sẵn trong Resource, mặc định rỗng (không để lại dấu vết nếu không cấu hình). Đây là lệch có chủ ý so với nguyên lý "cấu hình tối thiểu" của Pi → cần ADR ngắn khi viết lại bản Macro.
3. **Đóng băng schema khi nào:**
   - (a) Ở 1.0, chỉ phần tối thiểu (path, line, body, evidence, ext).
   - (b) Sau 2.0, khi Steward đã dùng schema thật.
   - **Đã chốt (hanh, 18/12/2026 18:21): phương án (a)**: đóng băng ở 1.0 chỉ phần tối thiểu `path`, `line`, `body`, `evidence`, `ext`; trường mới đi qua `ext`.
4. **Tên danh mục thị trường:**
   - (a) "Self-hosted MR Control Plane".
   - (b) Một tên đơn giản kiểu Pi, ví dụ "Self-hosted review bot runtime".
   - **Đã chốt (hanh, 18/12/2026 18:22): phương án (b)**: danh mục "Self-hosted review bot runtime"; khái niệm control plane chỉ giải thích ở Crux, thuật ngữ để [glossary.md](glossary.md).
5. **(Mới, lộ ra từ thí nghiệm) Marker ẩn trong comment.** Muốn chống trùng khi crash thì cần đánh dấu comment do bot đăng.
   - (a) Chấp nhận marker ẩn `<!-- … -->`: không hiển thị, nhưng vẫn là một dấu vết máy đọc được.
   - (b) Không dùng marker; nhận diện comment bằng tác giả cộng vị trí. Cách này không kín khi đăng bằng tài khoản cá nhân.
   - **Đã chốt (hanh, 18/12/2026 18:23): phương án (a)**: marker ẩn `<!-- pikawatch:… -->`, thuộc cấu hình danh tính, bật mặc định, tắt được (tắt thì chấp nhận rủi ro trùng khi crash).
