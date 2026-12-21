# ADR-15. Luật của shell suy từ hai trust level, không theo từng run mode (hanh chốt 21/12/2026)

*Thay cách [ADR-10](0010-local-rules-bypass.md) và [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md) gắn luật vào từng run mode. Bốn run mode giữ nguyên.*

- *Context*:
  - Shell đang quyết nhiều luật theo bốn run mode (`local`, `watch`, `ci`, `webhook`): dò sandbox, cờ `--rules`, tắt marker, mặc định `publish`, loại credential khuyến nghị. Các luật này nằm rải rác trong bảng trade-off.
  - ADR-10 đã chỉ ra quy tắc thật: run có bị người không được tin điều khiển hay không.
- *Decision*: shell chỉ phân hai mức.
  - **Operator**: `local`, `watch`. Người chạy là người được tin, giống Pi. Cho phép `--rules`, cho tắt marker, credential khuyến nghị có thể là OAuth subscription.
  - **External event**: `ci`, `webhook`. Run do event từ forge kích hoạt. Từ chối `--rules`, không cho tắt marker, template mặc định dùng API key.
  - Luật không phụ thuộc mức: không có sandbox thì đăng ở draft mode; tài khoản cá nhân mặc định draft.
- *Evidence*: chưa có.
- *Consequences*:
  - Thêm run mode mới chỉ cần nói nó thuộc mức nào.
  - `watch` được dùng `--rules`. Luật vẫn không lấy từ nhánh MR, nên MR author không đổi được luật.
