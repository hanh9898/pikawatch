# Thuật ngữ và nguồn

*Tách từ `macro.md`. Đối chiếu 18/12/2026.*

| Thuật ngữ | Dùng trong bản này cho | Nguồn |
|---|---|---|
| Control plane / controller / control loop | Bộ điều phối MR đưa trạng thái hiện tại về trạng thái mong muốn | https://kubernetes.io/docs/concepts/architecture/controller/ |
| Trusted Computing Base (TCB) | Phần phải tin: 5 phần của lõi cộng hộp ngoài | https://en.wikipedia.org/wiki/Trusted_computing_base |
| Reference monitor | Cơ chế mà mọi truy cập bắt buộc phải đi qua. Bên ghi forge của Pikawatch gom mọi lệnh ghi về một chỗ, nhưng không phải reference monitor theo nghĩa an toàn, vì extension trong cùng tiến trình đi vòng được ([ADR-20](../adr/0020-extensions-are-trusted-code.md)) | https://en.wikipedia.org/wiki/Reference_monitor |
| Sandbox / isolation | Hộp ngoài cho engine | https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/packages/coding-agent/docs/security.md |
| Separation of mechanism and policy | Lõi giữ cơ chế, resource giữ luật | https://en.wikipedia.org/wiki/Separation_of_mechanism_and_policy |
| Microkernel | Lõi tự xây tối thiểu, dịch vụ ở biên | https://en.wikipedia.org/wiki/Microkernel |
| Ports and Adapters | Trigger, Engine, Forge | https://alistair.cockburn.us/hexagonal-architecture/ |
| Extension point | Hook, Resource | https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/packages/coding-agent/docs/extensions.md |
| Narrow waist (hourglass) | Hợp đồng Finding | https://en.wikipedia.org/wiki/Hourglass_model |
| Idempotency | Chạy lại trên cùng head không sinh thêm | https://en.wikipedia.org/wiki/Idempotence |
| Functional core, imperative shell | Quyết định tái tạo được từ chuỗi sự kiện | https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell |
| Policy decision / enforcement (PDP/PEP), admission controller | Không dùng trong lõi; Gate là extension đặt trạng thái MR | https://www.openpolicyagent.org/docs/latest/ ; https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/ |
| Contract test | Bộ kiểm hợp đồng cho từng port; mỗi adapter phải qua bộ của port mình | https://martinfowler.com/bliki/ContractTest.html |
| Circuit breaker | Bộ ngắt bọc tiến trình engine | https://martinfowler.com/bliki/CircuitBreaker.html |
| Principle of least privilege | Hồ sơ hộp theo loại job, token có phạm vi | https://en.wikipedia.org/wiki/Principle_of_least_privilege |
| Prompt injection | Câu lệnh cài cho AI trong nội dung MR | https://owasp.org/www-project-top-10-for-large-language-model-applications/ |
| EFPR / Not-Useful Rate | Tỉ lệ báo nhầm / tỉ lệ nhận xét vô ích | Định nghĩa nội bộ; đo trên tập mẫu phân lát |
| `pass^k` | Chạy lặp k lần đều đạt | https://arxiv.org/abs/2406.12045 |
| Dark launching | Chạy ngầm không đăng | https://martinfowler.com/bliki/DarkLaunching.html |
| Property-based testing | Kiểm reconciler trên chuỗi sự kiện ngẫu nhiên | https://fast-check.dev/ |
| Diátaxis | Chia tài liệu thành bắt đầu, làm việc cụ thể, tham chiếu, giải thích | https://diataxis.fr/ |
| `llms.txt` | Điểm vào ngắn cho LLM ở gốc repo | https://llmstxt.org/ |
| `AGENTS.md` | Hướng dẫn cho coding agent; đồng thời là nguồn luật review mặc định | https://agents.md/ |
| `CLAUDE.md` và cú pháp `@import` | Trỏ Claude Code về `AGENTS.md` | https://docs.claude.com/en/docs/claude-code/memory |
| Agent Skills (`SKILL.md`) | Skill cài đặt `pikawatch-setup` và skill cho người đóng góp | https://agentskills.io/ |

