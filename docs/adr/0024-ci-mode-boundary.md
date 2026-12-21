# ADR-24. Ở chế độ `ci`, người đẩy được nhánh nguồn điều khiển pipeline; luật của vỏ chỉ chặn nội dung diff (hanh chốt 21/12/2026)

*Làm rõ [ADR-15](0015-two-trust-levels.md) và [ADR-20](0020-extensions-are-trusted-code.md) cho chế độ `ci`. Không thay ADR nào.*

- *Bối cảnh*, tra ngày 21/12/2026:
  - Pipeline MR của GitLab chạy theo nội dung nhánh nguồn, kể cả `.gitlab-ci.yml` ([GitLab Docs](https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/)).
  - Trên GitHub, sự kiện `pull_request` chạy workflow từ nhánh merge của PR. PR từ fork chỉ có token đọc và không có secret ([GitHub Docs](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target)).
  - Vì vậy người đẩy được nhánh nguồn sửa được cách pipeline gọi `pikawatch`: thêm `--rules`, đổi image hay phiên bản, cài extension khác, hoặc in biến CI chứa token ra log.
  - ADR-15 nói `ci` từ chối `--rules`. ADR-20 nói không nạp extension từ repo. Ở `ci`, Pikawatch không giữ được hai luật này trước người sửa pipeline.
- *Quyết định*:
  - Ở `ci`, luật của vỏ chỉ chặn nội dung diff (câu lệnh cài cho AI, tệp luật bị sửa), không chặn người sửa pipeline.
  - Giữ token khỏi tay tác giả MR là việc của forge. Ví dụ: biến CI/CD được bảo vệ trên GitLab, hay việc PR từ fork không có secret trên GitHub.
  - Mẫu `ci` chỉ dùng cho repo mà mọi người đẩy được nhánh đều đã được tin với secret của CI. Tài liệu cài đặt nói rõ điều này.
  - Tác giả MR không được tin thì dùng `webhook`: dịch vụ chạy ngoài repo, nên cấu hình và token không nằm trong tay tác giả.
- *Bằng chứng*: tài liệu của forge ở trên.
- *Hệ quả*:
  - Bảng mức tin cậy trong `micro.md` có thêm ghi chú cho `ci`.
  - Ca đầu-cuối của `ci` ở Tầng 2 kiểm cả trường hợp tác giả sửa pipeline, để ghi lại thứ forge chặn được và thứ không.
