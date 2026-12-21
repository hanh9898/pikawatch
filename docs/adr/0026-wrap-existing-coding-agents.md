# ADR-26. Engine là coding agent có sẵn được bọc ngoài; bỏ Native Engine tự dựng (hanh chốt 21/12/2026)

*Bổ sung [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md). Thay dòng "Native Engine dựng trên `pi-agent-core` hoặc OMP SDK" trong `macro.md` bản 21/12/2026. Dòng đó chưa có ADR.*

- *Context*:
  - Non-Goal của macro: "Không tự viết agent, provider layer hay harness mới."
  - `reference/architecture.md` mô tả Native Engine là "vòng lặp cộng provider". Dựng nó trên `pi-agent-core` nghĩa là Pikawatch tự viết tool, system prompt và cách quản lý context. Tức là viết một harness.
  - Pi đã có nhiều giao diện cho chính coding agent của nó: interactive, print, JSON, RPC, SDK ([README](https://github.com/earendil-works/pi), [rpc.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/rpc.md), đọc 21/12/2026). Chế độ RPC khởi động bằng `pi --mode rpc --no-session`.
  - SDK của Pi chạy trong process gọi nó. Engine phải chạy trong sandbox riêng, không chung process với token forge.
- *Decision*:
  - Mọi engine là một coding agent có sẵn, chạy như process riêng trong sandbox. Pikawatch chỉ viết adapter: dựng job, gọi engine, đọc Finding hoặc Patch.
  - Pi chạy qua RPC hoặc print. Claude Code chạy ở chế độ headless. Không dùng SDK trong process của core.
  - OMP chờ tra giao diện rồi mới chốt.
  - Fake engine trong test suite vẫn dựng trên `pi-agent-core` với faux provider. Đó là code test, không phải sản phẩm.
- *Evidence*: các trang ở trên.
- *Consequences*:
  - Hết mâu thuẫn với Non-Goal: Pikawatch không viết agent loop, tool hay system prompt của engine.
  - Muốn chỉnh hành vi bên trong engine thì chỉnh qua chính engine (extension, skill, prompt của Pi). Operator cài chúng trong sandbox profile.
  - Image OCI prebuilt mang Pi thay cho Native Engine.
  - Mỗi adapter engine khai báo danh sách file config mà engine tự nạp từ worktree ([ADR-27](0027-engine-config-from-default-branch.md)).
