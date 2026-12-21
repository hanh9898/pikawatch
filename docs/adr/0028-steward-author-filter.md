# ADR-28. Steward chỉ chạy trên MR của tác giả có quyền đẩy; Patch nằm ngoài luật bằng chứng (hanh chốt 21/12/2026)

*Bổ sung [ADR-11](0011-steward-in-0-1.md) và [ADR-21](0021-no-push-verb.md). Không thay ADR nào.*

- *Bối cảnh*:
  - Lõi không đọc nội dung Patch ([ADR-21](0021-no-push-verb.md)). Luật bằng chứng chỉ áp cho Finding ([ADR-23](0023-evidence-rule-scope.md)). Vì vậy bất biến "không đăng thiếu bằng chứng" không phủ Patch.
  - Một diff có câu lệnh cài cho AI có thể khiến Steward đề xuất sửa tệp CI hay script build. Sau ADR-21, cấu hình Steward chỉ còn `steward.scope`.
  - Claude Ship, tra ngày 21/12/2026:
    - "PR Steward skips drafts, pull requests from forks, and pull requests opened by someone without write access to the repository." ([PR Steward](https://code.claude.com/docs/en/pr-steward)).
    - Khâu duyệt cuối giao cho luật bảo vệ nhánh: bắt buộc một lượt duyệt, và không cho App vượt luật ([PR Steward setup](https://code.claude.com/docs/en/pr-steward-setup)).
    - Tài liệu không có danh sách đường dẫn cấm.
  - Patch là sửa theo dòng, nên không cập nhật được một nhánh tụt sau nhánh đích.
- *Quyết định*:
  - Tài liệu nói thẳng: Patch không qua luật bằng chứng.
  - Steward chỉ chạy trên MR mà tác giả có quyền đẩy vào repo, và bỏ qua MR từ fork. Quyền của tác giả đọc từ forge. Áp cho cả bốn chế độ.
  - Người bấm áp dụng một đề xuất là người duyệt cuối. Đội muốn chặn thêm thì dùng luật bảo vệ nhánh của forge.
  - Lõi không thêm luật đường dẫn.
  - Cập nhật nhánh tụt sau chỉ làm ở mức người vận hành: Steward cập nhật nhánh trong worktree, người vận hành tự đẩy.
- *Bằng chứng*: tài liệu Claude Ship ở trên.
- *Hệ quả*:
  - Bên đọc forge có thêm phép đọc quyền đẩy của tác giả MR.
  - MR từ fork và MR của người không có quyền đẩy vẫn được review như thường, chỉ không nhận Patch.
  - Tầng 0 có ca: Steward không chạy trên MR từ fork hay của tác giả không có quyền đẩy.
  - Số đo của 0.2 chỉ tính loại việc giao được bằng Patch.
