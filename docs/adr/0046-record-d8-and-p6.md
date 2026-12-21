# ADR-46. Ghi nhận hai thay đổi nguyên lý chưa có ADR: D8 thu hẹp, P6 mới (hanh chốt 21/12/2026)

*Ghi lại quyết định đã duyệt, không đổi nội dung nào trong [macro.md](../strategy/macro.md). Áp dụng luật "đổi mục có mã cần ADR" trong [docs/adr/README.md](README.md) cho hai thay đổi đã có trước luật đó.*

- *Context*:
  - Engine thứ hai (`cross-engine`, DeepSeek qua Fireworks) chặn PR #3 vì hai mục có mã đã đổi mà không có ADR nào ghi.
  - **D8 (Không hộp đen)**:
    - Bản trên `main` ghi: "mỗi lượt chạy đọc lại được — engine đã đọc gì, gọi gì, tốn bao nhiêu, vì sao đăng hay không đăng".
    - Đợt review macro thứ hai (commit `f3ecad3`, chủ dự án duyệt ngày 21/12/2026) thu hẹp thành "Không hộp đen ở phần của mình". Câu mới: core cam kết ghi đầu vào, đầu ra và quyết định của mình; engine báo thêm được bao nhiêu thì ghi bấy nhiêu.
    - Lý do lúc đó: Pikawatch hỗ trợ engine không mở (hộp đen, xem dòng "Không tin engine nào" trong bảng trade-off của macro). Core không thể cam kết ghi những gì engine không báo ra.
  - **P6 (Tài liệu đi theo chủ sở hữu)**:
    - Thêm trong đợt review macro đầu tiên (commit `9144ac9`, chủ dự án duyệt ngày 21/12/2026).
    - Nguồn: R16 trong [pi-audit-report.md](../strategy/pi-audit-report.md), "Tài liệu nằm trong package sở hữu nó", rút từ cách Pi đặt tài liệu trong `packages/*/docs/`.
  - Cả hai thay đổi có trước khi các nguyên lý được gắn mã và trước luật "đổi mục có mã cần ADR" (commit `67d2451`). Vì vậy lúc đó không ADR nào được viết.
- *Decision*:
  - **D8** giữ bản hiện tại: "Không hộp đen ở phần của mình". Core cam kết ghi lại được đầu vào, đầu ra và quyết định của core: tốn bao nhiêu, vì sao đăng hay không đăng. Phần engine đã đọc gì, gọi gì được ghi theo mức engine báo ra. Phần này không phải cam kết của core.
  - **P6** giữ bản hiện tại: khi có code, tài liệu tham chiếu (CLI, config, marker, log) nằm trong package sở hữu nó; `docs/` gốc chỉ giữ chiến lược, ADR và glossary.
  - Từ ADR này trở đi, mọi thay đổi nghĩa của một mục có mã đều cần ADR ngay trong PR đổi nó.
- *Evidence*:
  - Lịch sử git của `docs/strategy/macro.md`: `9144ac9` thêm R16 (sau thành P6), `f3ecad3` thu hẹp D8, `67d2451` gắn mã.
  - Verdict của engine thứ hai trên PR #3, run `50874136324`, ngày 21/12/2026.
- *Consequences*:
  - Mọi mục có mã trong macro giờ đều có ADR hoặc bản gốc làm nguồn.
  - Engine không mở vẫn dùng được mà không vi phạm D8. Đổi lại, người dùng chỉ thấy phần engine đó tự báo.
- *Rollback*:
  - Muốn trả D8 về bản cũ (core cam kết ghi cả việc engine đã đọc gì, gọi gì), viết một ADR mới. ADR đó phải nói engine nào không đáp ứng được và xử lý chúng thế nào, ví dụ chỉ cho phép engine mở.
  - Muốn bỏ P6 thì viết ADR mới. Hiện chưa có code, nên bỏ P6 không phải dời file nào.
