# ADR-21. Bỏ động từ `push` khỏi lõi; Patch của Steward chỉ là đề xuất hoặc được áp trên máy người vận hành (hanh chốt 21/12/2026)

*Thay [ADR-14](0014-steward-suggests-by-default.md). Thay phần động từ `push` của [ADR-11](0011-steward-in-0-1.md), và danh sách 4 động từ của [ADR-18](0018-closed-verb-list.md). Steward vẫn có từ 0.1, mặc định tắt.*

- *Bối cảnh*:
  - Rủi ro thật của `push`: mã do engine không tin được viết ra chạy trong CI có secret trước khi con người xem. Một đề xuất chỉ chạy khi người bấm áp dụng.
  - ADR-14 mở `push` bằng lời khai `steward.ciWithoutSecrets: true`. Tenet 1 của macro nói hành động không giới hạn được bằng hộp ngoài, hoặc bằng việc lõi không có động từ đó, thì dừng ở mức đề xuất. Một lời khai không phải hộp. Khóa này cũng là công tắc hành vi, trái [ADR-13](0013-config-is-data.md).
  - Các cách để forge không chạy CI trên commit của bot, tra ngày 21/12/2026:
    - GitHub: push bằng `GITHUB_TOKEN` không tạo lượt workflow mới ([GitHub Docs](https://docs.github.com/en/actions/concepts/security/github_token)).
    - GitLab: push bằng `CI_JOB_TOKEN` không tạo pipeline mới. Cách này cần GitLab 17.2 trở lên, và cần Maintainer bật "Allow Git push requests to the repository" ([GitLab Docs](https://docs.gitlab.com/ci/jobs/ci_job_token/)).
    - GitLab push option `ci.skip` chỉ bỏ pipeline của nhánh, không bỏ pipeline của MR ([GitLab Docs](https://docs.gitlab.com/ee/user/project/push_options.html)), nên không dùng được.
    - Cả hai cách dùng được đều chỉ hoãn rủi ro: lần push sau của người sẽ chạy CI trên cả commit của bot.
- *Quyết định*:
  - Lõi không có động từ `push`. Bên ghi forge còn 3 động từ: `comment`, `resolve`, `status`.
  - Ở mức sự kiện bên ngoài (`ci`, `webhook`): Patch nằm trong vùng diff mà forge cho comment thì thành suggestion. Patch còn lại thành comment chứa patch, kèm lệnh `git apply`.
  - Ở mức người vận hành (`local`, `watch`): vỏ áp Patch vào worktree trên máy, trên nhánh `pikawatch/<mr>`. Người vận hành xem rồi tự đẩy bằng git.
  - Bỏ `steward.ciWithoutSecrets`. Cấu hình của Steward chỉ còn `steward.scope`.
  - Muốn có lại `push` thì cần ADR mới, với một bảo đảm do forge hoặc hộp ngoài giữ, không phải lời khai.
- *Bằng chứng*: chưa có. Ca "diff cài câu lệnh, Patch sửa test chạy với secret" vào bộ Tầng 0; ca này phải cho thấy không có commit nào lên forge.
- *Hệ quả*:
  - Lõi nhỏ hơn một động từ. Tenet 1 được giữ bằng cấu trúc.
  - Steward không tự đưa MR về trạng thái xanh; người phải bấm áp dụng hoặc tự đẩy. Mục tiêu của mốc 0.2 đổi sang đo tỉ lệ đề xuất được áp dụng.
