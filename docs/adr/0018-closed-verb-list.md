# ADR-18. Danh sách động từ của bên ghi forge là đóng (hanh chốt 21/12/2026)

*Không thay ADR nào. Tổng hợp [ADR-7](0007-gate-extension-with-status-verb.md) (`status`) và [ADR-11](0011-steward-in-0-1.md) (`push`).*

- *Bối cảnh*: Gate thêm `status`, Steward thêm `push`. Nếu mỗi loại job mới lại thêm một động từ thì lời hứa "thêm tính năng với 0 dòng sửa lõi" chỉ đúng với hook.
- *Quyết định*:
  - Bên ghi forge có đúng 4 động từ: `comment`, `resolve`, `status`, `push`. Danh sách này là đóng.
  - Loại job mới phải tổ hợp từ 4 động từ này.
  - Thêm động từ thứ 5 phải có ADR mới kèm số đo dòng sửa lõi.
- *Bằng chứng*: số dòng sửa lõi của `status` (+4) ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2. `push` chưa đo.
- *Hệ quả*: approve, merge, force-push, xóa nhánh tiếp tục nằm ngoài lõi.
