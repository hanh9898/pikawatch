# ADR-14. Steward mặc định chỉ tạo suggestion; chỉ push commit khi CI của nhánh không nhận secret (hanh chốt 21/12/2026)

*Thay một phần [ADR-11](0011-steward-in-0-1.md): bỏ `steward.sensitivePaths` và `steward.onSensitive`. Phần còn lại của ADR-11 giữ nguyên.*

- *Context*:
  - ADR-11 chặn Patch chạm file nhạy cảm bằng một danh sách glob.
  - Danh sách chặn không bao giờ đủ. Sửa test, script trong `package.json`, `conftest.py` hay Makefile đều làm CI chạy code mới với secret của repo.
  - Pi gọi kiểu kiểm soát trong process này là "security theater" (R3'). Tenet 1 của macro: hành động nào không giới hạn được bằng sandbox thì dừng ở mức đề xuất cho con người.
- *Decision*:
  - Mặc định, Patch của Steward thành comment suggestion trên forge. Người dùng bấm apply.
  - Steward chỉ push commit khi operator khai báo pipeline của nhánh MR không nhận secret (`steward.ciWithoutSecrets: true`). Ví dụ: biến CI chỉ cấp cho protected branch, hoặc secret nằm sau environment cần manual approval.
  - `pikawatch doctor` kiểm phần kiểm được của khai báo này qua API của forge [chưa tra API cụ thể].
  - Verb `push` của ADR-11 giữ nguyên trong core.
- *Evidence*: chưa có. Ca "diff có prompt injection, Patch sửa test chạy với secret" vào test suite Tier 0.
- *Consequences*:
  - Với config mặc định, Steward không push commit nào.
  - Khai báo sai là trách nhiệm của operator. Tài liệu cài đặt phải nói rõ.
