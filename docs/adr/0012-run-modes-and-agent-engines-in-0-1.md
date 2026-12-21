# ADR-12. Bốn run mode, coding agent làm engine, hai loại credential đều có ở 0.1 (hanh chốt 21/12/2026)

*Thay thứ tự "chạy cục bộ trước, mở lên webhook sau" ngầm trong `macro.md` bản 18/12/2026. Không thay ADR nào trước đó.*

- *Context*:
  - Phỏng vấn người dùng đầu tiên (21/12/2026). Lý do bỏ các công cụ đã thử (PR-Agent, Claude Code Action, CodeRabbit): cần quyền Admin hoặc phải cài app; không cắm được engine của mình; bị ép AI attribution. Comment noise, duplicate hay stale không phải lý do.
  - Engine người dùng có: Claude Code theo subscription công ty cấp, pi, omp. Credential gồm API key và OAuth của subscription.
  - Người dùng cần cả bốn run mode từ đầu và không chọn một mode trước.
- *Decision*:
  - 0.1 có bốn run mode: `local` (chạy manual trên máy), `watch` (chạy background trên máy, theo dõi MR được giao), `ci`, `webhook`.
  - Engine mặc định là coding agent chạy trong worktree, không phải một lần gọi API trên diff.
  - Credential của engine có hai loại: API key và OAuth subscription. Cả hai do shell chọn, core không biết.
  - Ma trận forge × engine × run mode × loại credential là verification contract của 0.1. Mỗi ô có ca replay ở Tier 0.
- *Evidence*: chưa có. Kích thước ma trận và số ca sẽ ghi khi dựng replay suite.
- *Consequences*:
  - Comment sạch (không duplicate, không stale) vẫn là invariant của core, vì `watch`, `ci` và `webhook` tự chạy lặp lại. Nó không còn là điểm khác biệt chính.
  - OAuth subscription trong `ci` và `webhook` có thể vướng điều khoản của hãng [chưa tra]. Cho tới khi tra xong, template `ci` và `webhook` mặc định dùng API key. OAuth chỉ khuyến nghị cho `local` và `watch`.
  - Giới hạn của dự án chuyển từ công sức viết sang verification ma trận và bảo trì theo API của forge và engine.
