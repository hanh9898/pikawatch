# ADR-14. Steward mặc định chỉ đề xuất; chỉ đẩy commit khi CI của nhánh không nhận secret (hanh chốt 21/12/2026)

*Thay một phần [ADR-11](0011-steward-in-0-1.md): bỏ `steward.sensitivePaths` và `steward.onSensitive`. Phần còn lại của ADR-11 giữ nguyên.*

- *Bối cảnh*:
  - ADR-11 chặn Patch chạm tệp nhạy cảm bằng một danh sách glob.
  - Danh sách chặn không bao giờ đủ. Sửa test, script trong `package.json`, `conftest.py` hay Makefile đều làm CI chạy code mới với secret của repo.
  - Pi gọi kiểu kiểm soát trong tiến trình này là "security theater" (R3'). Tenet 1 của macro: hành động không giới hạn được bằng hộp ngoài thì dừng ở mức đề xuất cho con người.
- *Quyết định*:
  - Mặc định, Patch của Steward thành comment đề xuất trên forge. Người dùng bấm áp dụng.
  - Steward chỉ đẩy commit khi người vận hành khai báo pipeline của nhánh MR không nhận secret (`steward.ciWithoutSecrets: true`). Ví dụ: biến CI chỉ cấp cho nhánh được bảo vệ, hoặc secret nằm sau environment có duyệt tay.
  - `pikawatch doctor` kiểm phần kiểm được của khai báo này qua API của forge [chưa tra API cụ thể].
  - Động từ `push` của ADR-11 giữ nguyên trong lõi.
- *Bằng chứng*: chưa có. Ca "diff cài câu lệnh, Patch sửa test chạy với secret" vào bộ Tầng 0.
- *Hệ quả*:
  - Ở cấu hình mặc định, Steward không đẩy commit nào.
  - Khai báo sai là trách nhiệm của người vận hành; tài liệu cài đặt phải nói rõ.
