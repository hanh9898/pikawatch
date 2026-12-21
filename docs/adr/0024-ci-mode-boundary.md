# ADR-24. Ở run mode `ci`, ai push được source branch thì điều khiển được pipeline; luật của shell chỉ chặn nội dung diff (hanh chốt 21/12/2026)

*Làm rõ [ADR-15](0015-two-trust-levels.md) và [ADR-20](0020-extensions-are-trusted-code.md) cho run mode `ci`. Không thay ADR nào.*

- *Context*, tra ngày 21/12/2026:
  - Pipeline MR của GitLab chạy theo nội dung source branch, kể cả `.gitlab-ci.yml` ([GitLab Docs](https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/)).
  - Trên GitHub, event `pull_request` chạy workflow từ merge branch của PR. PR từ fork chỉ có token đọc và không có secret ([GitHub Docs](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target)).
  - Vì vậy ai push được source branch thì sửa được cách pipeline gọi `pikawatch`: thêm `--rules`, đổi image hay phiên bản, cài extension khác, hoặc in biến CI chứa token ra log.
  - ADR-15 nói `ci` từ chối `--rules`. ADR-20 nói không nạp extension từ repo. Ở `ci`, Pikawatch không giữ được hai luật này trước người sửa pipeline.
- *Decision*:
  - Ở `ci`, luật của shell chỉ chặn nội dung diff, như prompt injection hay file luật bị sửa. Luật không chặn người sửa pipeline.
  - Giữ token khỏi tay MR author là việc của forge. Ví dụ: biến CI/CD được bảo vệ trên GitLab, hay việc PR từ fork không có secret trên GitHub.
  - Template `ci` chỉ dùng cho repo mà mọi người push được nhánh đều đã được tin với secret của CI. Tài liệu cài đặt nói rõ điều này.
  - MR author không được tin thì dùng `webhook`. Dịch vụ này chạy ngoài repo, nên config và token không nằm trong tay MR author.
- *Evidence*: tài liệu của forge ở trên.
- *Consequences*:
  - Bảng trust level trong `micro.md` có thêm ghi chú cho `ci`.
  - Ca end-to-end của `ci` ở Tier 2 kiểm cả trường hợp tác giả sửa pipeline, để ghi lại thứ forge chặn được và thứ không.
