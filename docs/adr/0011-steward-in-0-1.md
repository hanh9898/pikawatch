# ADR-11. Steward có từ 0.1; core có verb để push commit; policy do config quyết, mặc định an toàn (hanh chốt 21/12/2026)

*Thay phần "Steward ở mốc 0.2" trong `macro.md` bản 18/12/2026. Không thay ADR nào trước đó.*

- *Context*:
  - Bản 18/12/2026 để Steward ở milestone 0.2, tắt mặc định.
  - Phỏng vấn người dùng đầu tiên (21/12/2026): Steward cần có ngay từ đầu. Steward được push lên MR của ai phải do config quyết. Steward xử lý thế nào khi Patch chạm file nhạy cảm cũng do config quyết.
  - Rủi ro: ADR-8 để injection ở mức nội dung ngoài ranh giới bảo đảm. Steward biến nội dung thành hành động. Một diff có prompt injection có thể sinh Patch sửa file CI. Core push Patch bằng token của bot, rồi pipeline chạy với secret của repo. Sandbox không chặn đường này, vì bên push là core.
- *Decision*:
  - Steward là extension có sẵn ở 0.1, bật bằng config, mặc định tắt.
  - Core thêm đúng một verb `push` vào forge writer ở 0.1. Verb này chỉ push lên source branch của MR. Không có force-push, không push lên default branch.
  - Policy nằm ở config, với mặc định an toàn:
    - `steward.scope`: `own | assigned | all`; mặc định `own` (chỉ MR của operator).
    - `steward.sensitivePaths`: danh sách glob; mặc định gồm file CI, script build, lockfile, file config chứa secret.
    - `steward.onSensitive`: `suggest | block | push`; mặc định `suggest` (đăng Patch dạng suggestion, người dùng bấm apply).
  - Shell kiểm `steward.sensitivePaths` trên Patch sau mọi hook, trước `push`. Cách này giống evidence rule chạy sau mọi hook.
- *Evidence*: chưa có. Số dòng sửa core cho verb `push` sẽ đo khi dựng core. Ca "diff có prompt injection, Patch sửa file CI" vào test suite Tier 0.
- *Consequences*:
  - Milestone 0.1 lớn hơn: thêm sandbox profile cho job ghi code, thêm ca test Steward ở Tier 0.
  - Milestone 0.2 không còn là milestone "có Steward", mà là milestone đo hiệu quả của Steward.
  - Operator nới thành `onSensitive: push` thì chịu đường tấn công nói trên. Tài liệu cài đặt phải nói rõ.
