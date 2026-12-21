# ADR-21. Bỏ verb `push` khỏi core; Patch của Steward chỉ là suggestion hoặc được apply trên máy operator (hanh chốt 21/12/2026)

*Thay [ADR-14](0014-steward-suggests-by-default.md). Thay phần verb `push` của [ADR-11](0011-steward-in-0-1.md), và danh sách 4 verb của [ADR-18](0018-closed-verb-list.md). Steward vẫn có từ 0.1, mặc định tắt.*

- *Context*:
  - Rủi ro thật của `push`: code do engine không tin được viết ra sẽ chạy trong CI có secret, trước khi có người xem. Một suggestion chỉ chạy khi có người bấm apply.
  - ADR-14 mở `push` bằng một lời khai: `steward.ciWithoutSecrets: true`. Tenet 1 của macro nói: hành động nào không giới hạn được bằng sandbox, hoặc bằng việc core không có verb đó, thì dừng ở mức suggestion. Một lời khai không phải sandbox. Key này cũng là công tắc hành vi, trái [ADR-13](0013-config-is-data.md).
  - Các cách để forge không chạy CI trên commit của bot, tra ngày 21/12/2026:
    - GitHub: push bằng `GITHUB_TOKEN` không tạo workflow run mới ([GitHub Docs](https://docs.github.com/en/actions/concepts/security/github_token)).
    - GitLab: push bằng `CI_JOB_TOKEN` không tạo pipeline mới. Cách này cần GitLab 17.2 trở lên, và cần Maintainer bật "Allow Git push requests to the repository" ([GitLab Docs](https://docs.gitlab.com/ci/jobs/ci_job_token/)).
    - GitLab push option `ci.skip` chỉ bỏ pipeline của nhánh, không bỏ pipeline của MR ([GitLab Docs](https://docs.gitlab.com/ee/user/project/push_options.html)), nên không dùng được.
    - Cả hai cách dùng được đều chỉ hoãn rủi ro: lần push sau của người sẽ chạy CI trên cả commit của bot.
- *Decision*:
  - Core không có verb `push`. Forge writer còn 3 verb: `comment`, `resolve`, `status`.
  - Ở mức external event (`ci`, `webhook`): Patch nằm trong vùng diff mà forge cho comment thì thành suggestion. Patch còn lại thành comment chứa patch, kèm lệnh `git apply`.
  - Ở mức operator (`local`, `watch`): shell apply Patch vào worktree trên máy, trên nhánh `pikawatch/<mr>`. Operator xem rồi tự push bằng git.
  - Bỏ `steward.ciWithoutSecrets`. Config của Steward chỉ còn `steward.scope`.
  - Muốn có lại `push` thì cần ADR mới, với một bảo đảm do forge hoặc sandbox giữ, không phải lời khai.
- *Evidence*: chưa có. Ca "diff có prompt injection, Patch sửa test chạy với secret" vào Tier 0. Ca này phải cho thấy không có commit nào lên forge.
- *Consequences*:
  - Core bớt một verb. Tenet 1 được giữ bằng cấu trúc.
  - Steward không tự đưa MR về trạng thái xanh. Người phải bấm apply hoặc tự push. Mục tiêu của milestone 0.2 đổi sang đo tỉ lệ suggestion được apply.
