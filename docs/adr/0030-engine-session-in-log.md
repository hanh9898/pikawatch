# ADR-30. Log ghi session của engine để operator mở lại (hanh chốt 21/12/2026)

*Bổ sung [ADR-9](0009-audit-log-open.md) và [ADR-26](0026-wrap-existing-coding-agents.md). Không thay ADR nào.*

- *Context*:
  - Pi lưu session thành file JSONL dạng cây ([How Pi Works](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/how-pi-works.md)). Session mở lại được bằng `--session <path|id>`, và tách nhánh mới bằng `--fork` ([sessions.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/sessions.md), [cli.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/cli.md), nhánh `main`, đọc 21/12/2026).
  - Claude Code Action có `session_id` để `--resume` một hội thoại.
  - `/ask` của PR-Agent 0.51.0 là một lần gọi model. Không có session nào để mở lại.
  - Log của Pikawatch đã ghi nguyên lệnh gọi engine, nhưng chưa ghi engine đã suy luận ra sao.
- *Decision*:
  - Port `Engine` trả thêm tham chiếu session (id hoặc path) khi engine có session.
  - Log ghi tham chiếu này cho mỗi run. Mỗi Finding trong log gắn với run sinh ra nó.
  - Ở `local` và `watch`, shell copy session file ra khỏi sandbox và để cạnh log.
  - Ở `ci` và `webhook`, giữ session là tùy chọn của operator, mặc định tắt. Session chứa nội dung diff và output lệnh.
  - Operator mở lại session bằng chính lệnh của engine, ví dụ `pi --session <id> --fork`, để hỏi vì sao có một Finding. Pikawatch không thêm lệnh chat riêng.
- *Evidence*: tài liệu Pi ở trên. Code PR-Agent đọc ngày 21/12/2026.
- *Consequences*:
  - Contract test của port `Engine` kiểm tham chiếu session khi adapter khai báo engine có session.
  - Core không đọc session.
  - Session file có thể chứa secret lỡ commit trong diff. Nó theo cùng luật che secret và nơi lưu như log.
