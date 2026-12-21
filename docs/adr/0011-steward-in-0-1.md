# ADR-11. Steward có từ 0.1; lõi có động từ đẩy commit; chính sách do cấu hình quyết, mặc định an toàn (hanh chốt 21/12/2026)

*Thay phần "Steward ở mốc 0.2" trong `macro.md` bản 18/12/2026. Không thay ADR nào trước đó.*

- *Bối cảnh*:
  - Bản 18/12/2026 để Steward ở mốc 0.2, tắt mặc định.
  - Phỏng vấn người dùng đầu tiên (21/12/2026): Steward cần có ngay từ đầu. Steward được đẩy lên MR của ai, và xử lý thế nào khi Patch chạm tệp nhạy cảm, đều phải do cấu hình quyết.
  - Rủi ro: ADR-8 để injection ở mức nội dung ngoài ranh giới bảo đảm. Steward biến nội dung thành hành động. Một diff có câu lệnh cài cho AI có thể sinh Patch sửa tệp CI. Lõi đẩy Patch bằng token của bot, rồi pipeline chạy với secret của repo. Hộp ngoài không chặn đường này, vì bên đẩy là lõi.
- *Quyết định*:
  - Steward là extension có sẵn ở 0.1, bật bằng cấu hình, mặc định tắt.
  - Lõi thêm đúng một động từ `push` vào bên ghi forge ở 0.1. Động từ này chỉ đẩy lên nhánh nguồn của MR; không có force-push, không đẩy lên nhánh mặc định.
  - Chính sách nằm ở cấu hình, với mặc định an toàn:
    - `steward.scope`: `own | assigned | all`; mặc định `own` (chỉ MR của người vận hành).
    - `steward.sensitivePaths`: danh sách glob; mặc định gồm tệp CI, script build, lockfile, tệp cấu hình secret.
    - `steward.onSensitive`: `suggest | block | push`; mặc định `suggest` (đăng Patch dạng đề xuất, người bấm áp dụng).
  - Vỏ kiểm `steward.sensitivePaths` trên Patch sau mọi hook, trước `push`, giống cách luật bằng chứng chạy sau mọi hook.
- *Bằng chứng*: chưa có. Số dòng sửa lõi cho động từ `push` sẽ đo khi dựng lõi. Ca "diff cài câu lệnh, Patch sửa tệp CI" vào bộ Tầng 0.
- *Hệ quả*:
  - Mốc 0.1 lớn hơn: thêm hồ sơ hộp cho job ghi code, thêm ca kiểm Steward ở Tầng 0.
  - Mốc 0.2 không còn là mốc "có Steward", mà là mốc đo hiệu quả của Steward.
  - Người vận hành nới `onSensitive: push` thì chịu đường tấn công trên; tài liệu cài đặt phải nói rõ.
