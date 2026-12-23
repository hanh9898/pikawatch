# Thuật ngữ và nguồn

*Tách từ `macro.md`. Đối chiếu 18/12/2026.*

| Thuật ngữ | Dùng trong bản này cho | Nguồn |
|---|---|---|
| Control plane / controller / control loop | Orchestrator của MR. Nó liên tục đưa trạng thái hiện tại về trạng thái mong muốn | https://kubernetes.io/docs/concepts/architecture/controller/ |
| Trusted Computing Base (TCB) | Phần phải tin: 5 phần của core cộng sandbox | https://en.wikipedia.org/wiki/Trusted_computing_base |
| Reference monitor | Cơ chế mà mọi truy cập bắt buộc phải đi qua. Forge writer của Pikawatch gom mọi lệnh ghi về một chỗ. Nhưng nó không phải reference monitor theo nghĩa an toàn, vì extension chạy trong cùng process đi vòng được ([ADR-20](../adr/0020-extensions-are-trusted-code.md)) | https://en.wikipedia.org/wiki/Reference_monitor |
| Sandbox / isolation | Môi trường cách ly mà engine chạy bên trong | https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/packages/coding-agent/docs/security.md |
| Separation of mechanism and policy | Core giữ cơ chế, resource giữ luật | https://en.wikipedia.org/wiki/Separation_of_mechanism_and_policy |
| Microkernel | Core tự xây ở mức tối thiểu, các dịch vụ khác nằm ở biên | https://en.wikipedia.org/wiki/Microkernel |
| Ports and Adapters | Trigger, Engine, Forge | https://alistair.cockburn.us/hexagonal-architecture/ |
| Extension point | Hook, Resource | https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/packages/coding-agent/docs/extensions.md |
| Narrow waist (hourglass) | Finding contract | https://en.wikipedia.org/wiki/Hourglass_model |
| Idempotency | Chạy lại trên cùng head không sinh thêm gì | https://en.wikipedia.org/wiki/Idempotence |
| Functional core, imperative shell | Quyết định tái tạo được từ chuỗi event | https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell |
| Policy decision / enforcement (PDP/PEP), admission controller | Không dùng trong core. Gate là extension set status cho MR | https://www.openpolicyagent.org/docs/latest/ ; https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/ |
| Contract test | Test suite kiểm contract cho từng port. Mỗi adapter phải qua suite của port mình | https://martinfowler.com/bliki/ContractTest.html |
| Circuit breaker | Cơ chế bọc process engine, ngắt engine sau N lần lỗi liên tiếp | https://martinfowler.com/bliki/CircuitBreaker.html |
| Principle of least privilege | Sandbox profile theo loại job, token có scope | https://en.wikipedia.org/wiki/Principle_of_least_privilege |
| Prompt injection | Câu lệnh giấu trong nội dung MR để điều khiển AI | https://owasp.org/www-project-top-10-for-large-language-model-applications/ |
| EFPR / Not-Useful Rate | Tỉ lệ false positive / tỉ lệ noise | Định nghĩa nội bộ; đo bằng sliced eval trên sample set |
| `pass^k` | Chạy lặp k lần đều đạt | https://arxiv.org/abs/2406.12045 |
| Dark launching, dry run | Chạy thật nhưng không đăng gì lên forge | https://martinfowler.com/bliki/DarkLaunching.html |
| Property-based testing | Kiểm reconciler trên chuỗi event ngẫu nhiên | https://fast-check.dev/ |
| Diátaxis | Chia tài liệu thành bốn loại: tutorial, how-to, reference, explanation | https://diataxis.fr/ |
| `llms.txt` | Điểm vào ngắn cho LLM ở gốc repo | https://llmstxt.org/ |
| `AGENTS.md` | Hướng dẫn cho coding agent. File này cũng là nguồn luật review mặc định | https://agents.md/ |
| `CLAUDE.md` và cú pháp `@import` | Trỏ Claude Code về `AGENTS.md` | https://docs.claude.com/en/docs/claude-code/memory |
| Agent Skills (`SKILL.md`) | Skill cài đặt `pikawatch-setup` và skill cho người đóng góp | https://agentskills.io/ |
| Core | Phần nhỏ nhất của Pikawatch, gồm 5 trách nhiệm: reconciler kèm marker, forge writer, rule loader, evidence rule, Finding contract. Token forge chỉ nằm ở đây | — |
| Shell | Phần bọc ngoài core. Shell nhận biết run mode, đọc config, gọi engine trong sandbox và ghi log | https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell |
| Sandbox profile | Thiết lập sandbox cho từng loại job, ví dụ engine được mang config nào vào | — |
| Supervisor | Process bọc ngoài engine để theo dõi và ngắt engine khi cần. Circuit breaker chạy ở đây | — |
| Forge writer / forge reader | Forge writer là chỗ duy nhất trong core gửi lệnh ghi lên forge. Forge reader gồm các lệnh đọc từ forge: head, diff, file ở default branch, comment bot đã đăng | — |
| Verb / closed verb list | Verb là một lệnh ghi mà forge writer cho phép. Closed verb list nghĩa là chỉ có đúng `comment`, `resolve`, `status`, `description`, `label` ([ADR-33](../adr/0033-description-verb.md), [ADR-36](../adr/0036-label-verb.md)). Không có approve, merge hay push. `comment` và `label` có thêm đích `issue`, chỉ cho extension `triage` ([ADR-40](../adr/0040-issue-target-for-comment-and-label.md)) | — |
| Shared rule pack | Bộ luật review dùng chung cho nhiều repo. Rule loader nạp nó trước `AGENTS.md` của repo | — |
| Contract / Finding contract | Contract là định dạng dữ liệu cố định giữa hai phần. Finding contract là định dạng của một nhận xét mà engine trả về | — |
| Rule loader | Phần của core đọc luật review. Nó chỉ đọc từ default branch, để MR không tự đổi được luật review chính nó | — |
| Evidence rule | Luật "không có bằng chứng thì không đăng". Mỗi Finding phải quote một đoạn có thật trong diff hoặc trong file ở head | — |
| Marker | Chuỗi ẩn `<!-- pikawatch:<key> -->` ở cuối mỗi comment. Nhờ marker, bot nhận ra comment nó đã đăng, kể cả sau crash | — |
| Orchestrator | Thành phần điều phối: nhận event, dispatch job cho engine, rồi chỉ đăng phần chênh lệch. Pikawatch là một orchestrator cho MR | — |
| Dispatch job / build plan | Dispatch job là giao việc cho engine. Build plan là từ kết quả của engine, tính ra cần đăng, resolve và set status gì | — |
| Agent loop | Vòng lặp trong đó model gọi tool, đọc kết quả rồi gọi tiếp cho tới khi xong. Việc này thuộc engine; Pikawatch không tự viết | — |
| Context compaction | Rút gọn lịch sử hội thoại khi sắp vượt giới hạn context của model. Việc này thuộc engine | — |
| Context file | File mà coding agent tự nạp làm hướng dẫn, ví dụ `AGENTS.md`, `CLAUDE.md` | — |
| Permission system | Hệ thống cho phép hay chặn từng hành động bên trong process. Pikawatch không có permission system; ranh giới nằm ở sandbox | — |
| Audit log | Log ghi lại mọi run để kiểm tra về sau. Ở Pikawatch là JSONL append-only, đã che secret | — |
| Trust level | Mức tin cậy của một run. Có 2 mức: operator (`local`, `watch`) và external event (`ci`, `webhook`). Mọi luật của shell suy ra từ đây | — |
| Trust boundary | Chỗ dữ liệu từ bên không được tin đi vào, ví dụ đầu ra của engine và file config. Chỉ kiểm dữ liệu ở đây | — |
| Security boundary | Ranh giới mà bên kia không vượt qua được, kể cả khi cố ý. Sandbox là security boundary; closed verb list thì không | — |
| External event | Event từ forge kích hoạt run ở `ci` hoặc `webhook`. Nội dung do người khác viết nên ít được tin hơn | — |
| Operator | Người cài và chạy Pikawatch, giữ credential và config | — |
| MR author / repo owner | MR author là người mở MR. Repo owner là chủ repo, được tin | — |
| Design discipline | Quy tắc giúp extension tử tế làm đúng, nhưng không chặn được bên cố ý vượt qua. Closed verb list là design discipline, không phải security boundary | — |
| Secret scan | Quét diff tìm secret như key hay mật khẩu trước khi dispatch job | — |
| Replay | Chạy lại các event đã ghi để kiểm tra phiên bản engine mới trước khi dùng thật | — |
| Stale | Comment không còn đúng vì head đã đổi | — |
| Duplicate / duplicate event / late event | Duplicate là cùng một nhận xét bị đăng hai lần. Duplicate event là forge gửi cùng một event nhiều lần. Late event là event về muộn, sau khi đã có head mới hơn | — |
| Source of truth | Nơi giữ dữ liệu gốc, các chỗ khác suy ra từ đó. Cache trên máy không phải source of truth | — |
| Run / run mode | Run là một lần Pikawatch chạy trên một MR. Run mode là cách chạy: `local`, `watch`, `ci` hoặc `webhook` | — |
| Background / manual | Background là chạy nền và tự theo dõi MR, như `watch`. Manual là người dùng tự gọi lệnh | — |
| Draft mode | Comment được đăng dạng nháp. Chỉ người dùng thấy, cho tới khi họ bấm Submit | — |
| Set status | Đặt trạng thái xanh hoặc đỏ cho MR trên forge | — |
| Suggestion / apply | Suggestion là đề xuất sửa code nằm ngay trong comment trên forge. Apply là bấm nút để forge tạo commit từ đề xuất đó | — |
| Default branch / source branch | Default branch là nhánh chính của repo. Source branch là nhánh của MR | — |
| Quote | Đoạn trích nguyên văn từ diff hoặc file, dùng làm bằng chứng cho Finding | — |
| Rate limit | Giới hạn số request trong một khoảng thời gian mà forge hoặc nhà cung cấp model đặt ra | — |
| Scope | Phạm vi. Scope của token là các quyền token có. `scope` của Finding là một dòng, một file hay cả MR | — |
| Invariant | Điều luôn phải đúng, dù chạy thế nào. Core giữ 3 invariant: không đăng thiếu bằng chứng, không đăng sai head, event lặp hay đến muộn không ghi thêm | — |
| Core test | Phép thử: xóa hết extension có sẵn mà 3 invariant vẫn giữ | — |
| Deletion test | Phép thử: xóa một phần đi thì hỏng cái gì. Phần trong core phải trả lời được câu này. Xóa một extension thì chỉ được mất đúng tính năng của nó | — |
| Test suite / regression test | Test suite là một bộ test chạy cùng nhau. Regression test kiểm rằng thay đổi mới không làm hỏng thứ đang chạy đúng | — |
| End-to-end | Test chạy trọn vòng trên hạ tầng thật | — |
| Eval set / sample set | Eval set là bộ ca có đáp án để chấm chất lượng review. Sample set là tập event MR đại diện dùng để đo | — |
| Sliced eval | Chấm điểm tách theo từng nhóm ca, thay vì chỉ một số trung bình chung | — |
| Fake / malicious / gullible / broken engine | Các engine giả dùng trong test. Fake trả kết quả định sẵn. Malicious cố ý làm hại. Gullible dễ bị prompt injection dắt đi. Broken bị lỗi | — |
| Fake forge | Forge giả trong test, không gọi GitLab hay GitHub thật | — |
| Clean diff | Diff không có lỗi. Bot đúng thì không comment gì trên clean diff | — |
| False positive | Báo nhầm: bot chỉ ra một lỗi không có thật | — |
| Noise | Nhận xét không giúp gì cho người đọc | — |
| Trace | Bản ghi chi tiết một run của engine: đã đọc gì, gọi tool gì, trả về gì | — |
| Tier 0 / 1 / 2 | Ba tầng verification theo chi phí. Tier 0 không tốn token, chạy trên mọi thay đổi code. Tier 1 tốn ít token, chạy khi đổi prompt, luật, model hoặc engine. Tier 2 là end-to-end trên hạ tầng thật, chạy thưa | — |
| Verification | Kiểm chứng rằng sản phẩm chạy đúng | — |
| Pin | Giữ cố định một phiên bản, không tự nâng | — |
| Freeze | Không đổi nữa, trừ khi có ADR mới | — |
| Backward compatibility | Bản mới vẫn chạy với dữ liệu, config hay code viết cho bản cũ | — |
| Prebuilt | Dựng sẵn, ví dụ image OCI có sẵn engine và sandbox | — |
| One-line CI template | Template CI chỉ cần thêm một dòng vào pipeline: CI component trên GitLab, Action trên GitHub | — |
| `init` / `doctor` | `pikawatch init` tạo config ban đầu. `pikawatch doctor` chẩn đoán cài đặt và cộng tổng chi phí token | — |
| Import graph budget | Giới hạn kích thước cây module mà mỗi entry point kéo theo khi import, kiểm trong CI | — |
| Identity | Cách bot hiện ra trên forge: tài khoản `bot` hay `personal`, tên tác giả git, phần đầu và phần cuối của comment | — |
| AI attribution | Dòng ghi "do AI tạo" mà nhiều công cụ tự gắn vào commit, PR hay comment | — |
| Subscription / session | Subscription là gói thuê bao của nhà cung cấp model, ví dụ thuê bao Claude. Session là một phiên làm việc của coding agent | — |
| Lệnh verify (`verify.commands`) | Lệnh của repo (test, linter, type check) mà shell chạy trong sandbox trước job review. Output do shell ghi là một nguồn bằng chứng ([ADR-29](../adr/0029-verify-by-running-commands.md)) | — |
| Phản hồi thật | Reaction, reply và trạng thái resolve trên comment của bot, shell ghi vào log để tính tỉ lệ false positive ngoài eval set ([ADR-39](../adr/0039-features-41-50.md)) | — |
| Nguồn ticket | Nơi shell đọc ticket cho mục `ticket`: issue liên kết trên forge, hoặc Backlog.com ([ADR-39](../adr/0039-features-41-50.md)) | — |
| Mutation testing | Sửa nhỏ code (mutant) rồi chạy test. Mutant còn sống, tức test vẫn xanh, cho thấy test không bắt được thay đổi đó ([ADR-41](../adr/0041-creative-features-51-60.md)) | — |
| Attestation | Bản ghi có chữ ký nói một artifact đã qua một bước kiểm tra. Pikawatch dùng định dạng in-toto ([ADR-41](../adr/0041-creative-features-51-60.md)) | — |
| Mã nguyên lý, bất biến | Mã cố định của mỗi nguyên lý trong macro: `C`, `P`, `D`, `T`, `N`, và `I` cho bất biến kiểm được. ADR, spec và PR trích mã; đổi nội dung một mục có mã thì cần ADR mới | — |
| Feature gate, stage | Công tắc `features.<tên>` cho tính năng mới. Stage là `experimental`, `stable` hoặc `deprecated` ([ADR-42](../adr/0042-feature-stages-and-rollback.md)) | Rust feature gate |
| Stabilization report | Báo cáo để đưa một tính năng lên `stable`: quyết định và chỗ lệch so với ADR, số đo, rollback, tài liệu và contract test ([ADR-42](../adr/0042-feature-stages-and-rollback.md)) | Rust stabilization guide |
| DCO (Developer Certificate of Origin) | Lời xác nhận người đóng góp có quyền gửi đóng góp đó, ghi bằng dòng `Signed-off-by` trong commit. Chỉ người ký được, agent không ký ([CONTRIBUTING](../../CONTRIBUTING.md)) | Linux kernel, `submitting-patches.rst` |
| Autonomy | Chế độ Pikawatch tự push, approve, merge mà không cần người, chỉ sau khi mọi cổng máy xanh. Mặc định tắt [ADR-43](../adr/0043-autonomy-mode.md) | — |
| Cổng máy (machine gate) | Một kiểm tra tự động thay cho bước duyệt của người. Thiếu hay lỗi một cổng thì dừng ở đề xuất (fail closed) ([ADR-43](../adr/0043-autonomy-mode.md), [CONTRIBUTING.md](../../CONTRIBUTING.md#machine-gates)) | — |
| Trailer nguồn gốc | Dòng cuối commit ghi agent nào viết và trong session nào (`Co-Authored-By`, `Agent-Session` hoặc trailer của engine). Thay DCO cho commit do agent viết [CONTRIBUTING.md](../../CONTRIBUTING.md#provenance-trailers-agents) | Git trailer |
| File cổng | File định nghĩa các cổng máy của repo này: `.github/`, `scripts/`, `AGENTS.md`, `CLAUDE.md`. PR chạm chúng cần owner duyệt qua `CODEOWNERS` ([CONTRIBUTING.md](../../CONTRIBUTING.md#machine-gates)) | GitHub CODEOWNERS |
| Escalation | Issue có nhãn `escalation` và nhãn `severity:` mà swarm mở cho owner. Ba loại: `emergency`, `decision`, `blocked`. Không ai nhận thì tự nâng mức; mức `critical` dừng mọi merge ([CONTRIBUTING.md](../../CONTRIBUTING.md#escalation-and-the-circuit-breaker)) | Gas Town escalation |
| Circuit breaker | Cổng tự dừng merge khi số revert gần đây đạt ngưỡng; owner mở lại ([CONTRIBUTING.md](../../CONTRIBUTING.md#escalation-and-the-circuit-breaker)) | Rust LLM policy |
| Kế hoạch (exec plan) | Thư mục trong `docs/plans/` ghi mục tiêu, nhật ký quyết định và `steps.json` cho việc nhiều PR ([plans/README.md](../plans/README.md)) | OpenAI exec-plans |
| Tham chiếu session | Id hoặc path của session engine, ghi trong log để operator mở lại ([ADR-30](../adr/0030-engine-session-in-log.md)) | — |
| Milestone | Mốc phát triển 0.1, 0.2, 0.3. Mỗi milestone chỉ đóng khi đạt các threshold đặt trước | — |
| Adoption gate | Cửa đo có người dùng thật hay không. Có 3 gate, qua theo thứ tự: operator dùng trên mọi MR, đồng nghiệp tự cài, người ngoài dùng | — |
| Trade-off | Chọn cái này thì chịu mất cái kia | — |
| Doctrine | Các nguyên tắc nền, không đổi, của sản phẩm | — |
| Commodity | Thứ phổ biến, dễ thay, không còn tạo khác biệt. Ở đây engine là commodity | — |
| Floor / ceiling | Floor là điều kiện thấp nhất để bắt đầu dùng, ví dụ quyền `Developer`. Ceiling là mức cao nhất có thể mở lên, ví dụ webhook cho cả tổ chức | — |
| Middleman fee | Phí mà một dịch vụ đứng giữa thu thêm, ngoài tiền model và hạ tầng. Pikawatch tự host nên không thu phí này | — |
