# ADR-18. Forge writer có closed verb list (hanh chốt 21/12/2026)

*Không thay ADR nào. Tổng hợp [ADR-7](0007-gate-extension-with-status-verb.md) (`status`) và [ADR-11](0011-steward-in-0-1.md) (`push`).*

- *Context*: Gate thêm `status`, Steward thêm `push`. Nếu mỗi loại job mới lại thêm một verb thì lời hứa "thêm tính năng với 0 dòng sửa core" chỉ đúng với hook.
- *Decision*:
  - Forge writer có đúng 4 verb: `comment`, `resolve`, `status`, `push`. Danh sách này là đóng.
  - Loại job mới phải tổ hợp từ 4 verb này.
  - Thêm verb thứ 5 phải có ADR mới, kèm số đo dòng sửa core.
- *Evidence*: số dòng sửa core của `status` (+4) ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2. `push` chưa đo.
- *Consequences*: approve, merge, force-push, xóa nhánh tiếp tục nằm ngoài core.
