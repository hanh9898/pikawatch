# ADR

Mỗi tệp là một quyết định lệch có chủ ý so với Pi. Dạng cố định: bối cảnh, quyết định, bằng chứng, hệ quả.

Luật: ADR chỉ thêm. Quyết định cũ bị thay thì viết ADR mới và trỏ về cái cũ, không sửa nội dung cũ.

ADR 0001–0010 ghi thiết kế của prototype 0.0.1, đã bị xóa khỏi working tree ngày 18/12/2026. Chúng được giữ làm lịch sử quyết định.

ADR 0011–0012 ghi quyết định từ phỏng vấn người dùng đầu tiên ngày 21/12/2026. ADR 0013–0019 ghi quyết định từ bản review macro cùng ngày; ADR 0020–0024 ghi quyết định từ lần review macro thứ hai; ADR 0025–0028 ghi quyết định từ lần review thứ ba. Mỗi ADR nói rõ nó thay ADR nào.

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
| [0013](0013-config-is-data.md) | Cấu hình chỉ là dữ liệu (hanh chốt 21/12/2026) | cấu hình giữ đường dẫn, tên, ngưỡng; muốn hành vi khác thì thay extension. |
| [0014](0014-steward-suggests-by-default.md) | Steward mặc định chỉ đề xuất (hanh chốt 21/12/2026) | thay một phần ADR-11: Patch thành đề xuất; chỉ đẩy khi CI của nhánh không nhận secret. |
| [0015](0015-two-trust-levels.md) | Hai mức tin cậy (hanh chốt 21/12/2026) | luật của vỏ suy từ "người vận hành" (`local`, `watch`) và "sự kiện bên ngoài" (`ci`, `webhook`). |
| [0016](0016-drop-defect-only.md) | Bỏ `defect-only` (hanh chốt 21/12/2026) | thay một phần ADR-8: danh sách cụm từ không phải lớp an toàn. |
| [0017](0017-contract-tests-per-port.md) | Kiểm hợp đồng theo port (hanh chốt 21/12/2026) | thay ma trận tổ hợp của ADR-12 bằng bộ kiểm cho từng port. |
| [0018](0018-closed-verb-list.md) | Danh sách động từ đóng (hanh chốt 21/12/2026) | `comment`, `resolve`, `status`, `push`; thêm động từ phải có ADR và số đo. |
| [0019](0019-wider-finding-freeze-before-1-0.md) | Mở rộng Finding, đóng băng trước 1.0 (hanh chốt 21/12/2026) | thay ADR-5: thêm `range`, `scope`, bằng chứng từ tệp ở head. |
| [0020](0020-extensions-are-trusted-code.md) | Extension là mã được tin như bản cài (hanh chốt 21/12/2026) | chỉ người vận hành cài, không nạp từ repo được review; danh sách động từ không phải ranh giới an toàn; phạm vi token do người vận hành chọn. |
| [0021](0021-no-push-verb.md) | Bỏ động từ `push` khỏi lõi (hanh chốt 21/12/2026) | thay ADR-14 và phần `push` của ADR-11, ADR-18: còn 3 động từ; Patch là đề xuất trên forge hoặc được áp trên máy người vận hành. |
| [0022](0022-core-test-and-marker.md) | Marker thuộc lõi; phép thử lõi giữ 3 bất biến (hanh chốt 21/12/2026) | dedupe và lỗi thời là hook mặc định; lõi không lớn thêm. |
| [0023](0023-evidence-rule-scope.md) | Luật bằng chứng nói đúng phạm vi (hanh chốt 21/12/2026) | bổ sung ADR-19: chặn trích dẫn không có thật, không chặn nhận định sai; Finding cấp MR trích từ diff. |
| [0024](0024-ci-mode-boundary.md) | Ranh giới của chế độ `ci` (hanh chốt 21/12/2026) | người đẩy được nhánh nguồn điều khiển pipeline; luật của vỏ ở `ci` chỉ chặn nội dung diff; tác giả không được tin thì dùng `webhook`. |
| [0025](0025-engine-credentials-like-pi.md) | Credential của engine giữ như Pi (hanh chốt 21/12/2026) | thay hệ quả "[chưa tra]" của ADR-12: vỏ giữ API key và OAuth, kể cả thuê bao Claude, trong `auth.json`; rủi ro với điều khoản Anthropic ghi rõ. |
| [0026](0026-wrap-existing-coding-agents.md) | Bọc coding agent có sẵn (hanh chốt 21/12/2026) | bỏ Native Engine tự dựng; Pi qua RPC hoặc print, Claude Code headless, chạy ngoài tiến trình lõi. |
| [0027](0027-engine-config-from-default-branch.md) | Tệp cấu hình engine từ nhánh mặc định (hanh chốt 21/12/2026) | trước khi giao job, vỏ thay tệp cấu hình engine trong worktree bằng bản ở nhánh mặc định. |
| [0028](0028-steward-author-filter.md) | Steward lọc theo tác giả (hanh chốt 21/12/2026) | Steward chỉ chạy trên MR của tác giả có quyền đẩy, bỏ MR từ fork; Patch nằm ngoài luật bằng chứng; nhánh tụt sau chỉ ở mức người vận hành. |

Thước đo Pi (R1–R9) và trích nguồn ở [`../strategy/pi-audit-report.md`](../strategy/pi-audit-report.md) mục 1.
