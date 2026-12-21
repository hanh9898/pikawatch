# ADR

Mỗi tệp là một quyết định lệch có chủ ý so với Pi. Dạng cố định: bối cảnh, quyết định, bằng chứng, hệ quả.

Luật: ADR chỉ thêm. Quyết định cũ bị thay thì viết ADR mới và trỏ về cái cũ, không sửa nội dung cũ.

ADR 0001–0010 ghi thiết kế của prototype 0.0.1, đã bị xóa khỏi working tree ngày 18/12/2026. Chúng được giữ làm lịch sử quyết định.

ADR 0011–0012 ghi quyết định từ phỏng vấn người dùng đầu tiên ngày 21/12/2026. Chúng thay một phần `macro.md` bản 18/12/2026, không thay ADR nào trước đó.

| ADR | Tên | Quyết định |
|---|---|---|
| [0001](0001-reconciler-in-core.md) | Lõi giữ trạng thái MR (reconciler) | giữ reconciler theo head trong lõi, gọn nhất có thể. |
| [0002](0002-forge-is-source-of-truth.md) | Forge là nguồn sự thật, tệp chỉ là cache | đọc lại comment của bot từ forge trước khi đăng; tệp chỉ để tăng tốc. |
| [0003](0003-no-trust-user-input.md) | Không chạy kiểu "tin người dùng" | luật chỉ nạp từ nhánh mặc định; engine luôn chạy trong hộp ngoài không có token. Không thêm kiểm soát trong tiến trìn… |
| [0004](0004-hidden-marker.md) | Marker ẩn trong comment, bật mặc định (hanh chốt 18/12/2026) | mỗi comment mang `<!-- pikawatch:<key> -->`, bật mặc định, tắt được trong cấu hình danh tính. |
| [0005](0005-freeze-finding-contract.md) | Đóng băng hợp đồng Finding tối thiểu ở 0.1 (hanh chốt 18/12/2026) | ở 0.1 chỉ đóng băng `path`, `line`, `body`, `evidence`, `ext`. Mọi trường khác vào `ext`. |
| [0006](0006-identity-in-settings.md) | Danh tính có sẵn tùy chọn trong cấu hình (hanh chốt 18/12/2026) | `commentPrefix`, `commentFooter`, `commitTrailers`, `gitAuthor` có sẵn trong resource, mặc định rỗng. Phần cài đặt vẫ… |
| [0007](0007-gate-extension-with-status-verb.md) | Gate là extension có sẵn, mặc định tắt; lõi có động từ `status` (hanh chốt 18/12/2026) | gate đóng gói sẵn, bật bằng một dòng cấu hình, mặc định tắt. Lõi thêm động từ `status`. |
| [0008](0008-injection-content-out-of-scope.md) | Injection ở mức nội dung nằm ngoài ranh giới bảo đảm; giới hạn thiệt hại bằng hai lớp như Pi (hanh chốt 18/12/2026) | không thêm cơ chế nào vào lõi. |
| [0009](0009-audit-log-open.md) | Việc còn mở: nhật ký kiểm toán | ghi JSONL append-only ở lớp vỏ, đã che secret, giống cách Pi ghi session. Không vào lõi. |
| [0010](0010-local-rules-bypass.md) | Thử luật cục bộ vòng qua "luật chỉ từ nhánh mặc định", chỉ ở chế độ cục bộ | `pikawatch review --rules <tệp>` bọc bên đọc forge, trả tệp cục bộ thay cho tệp ở nhánh mặc định. Vỏ chỉ cho cờ này ở… |
| [0011](0011-steward-in-0-1.md) | Steward có từ 0.1; lõi có động từ đẩy commit (hanh chốt 21/12/2026) | Steward có sẵn, mặc định tắt; `push` chỉ lên nhánh nguồn của MR; phạm vi và tệp nhạy cảm do cấu hình quyết, mặc định an toàn. |
| [0012](0012-run-modes-and-agent-engines-in-0-1.md) | Bốn chế độ chạy, coding agent làm engine, hai loại credential ở 0.1 (hanh chốt 21/12/2026) | `local`, `watch`, `ci`, `webhook`; engine là coding agent trong worktree; API key và OAuth; ma trận là hợp đồng kiểm chứng. |

Thước đo Pi (R1–R9) và trích nguồn ở [`../strategy/pi-audit-report.md`](../strategy/pi-audit-report.md) mục 1.
