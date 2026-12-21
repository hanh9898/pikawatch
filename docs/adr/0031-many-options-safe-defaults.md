# ADR-31. Người dùng có nhiều option nhất có thể, mặc định an toàn (hanh chốt 21/12/2026)

*Thay [ADR-13](0013-config-is-data.md). Sửa tenet 4 của `macro.md`.*

- *Context*:
  - ADR-13 cấm config chứa công tắc đổi cách một extension hoạt động. Muốn hành vi khác thì thay cả extension. ADR-13 dựa trên nguyên lý config tối thiểu của Pi (R2) và tenet 4 "Bỏ bớt trước khi thêm".
  - Khi so với PR-Agent, chủ dự án chốt core value: "tất cả mọi thứ người dùng đều có nhiều option nhất có thể".
  - Phỏng vấn ngày 21/12/2026 cũng ghi "everything is config driven" cho Steward.
  - `pr_agent/settings/configuration.toml` của PR-Agent 0.51.0 có 305 dòng gán key (đếm bằng `grep -cE "^[a-z_]+\s*="`).
- *Decision*:
  - Hành vi nào có nhiều cách hợp lý thì thành option trong config, có giá trị mặc định an toàn.
  - Thay cả extension vẫn làm được ([ADR-20](0020-extensions-are-trusted-code.md)).
  - Những thứ sau không thành option nếu không có ADR riêng: evidence rule, closed verb list, sandbox, engine không giữ token forge, luật chỉ đọc từ default branch.
  - Option nới ranh giới an toàn chỉ đặt được ở config của operator, không đặt được từ config trong repo. Ví dụ: cho mọi người gọi lệnh qua comment.
  - Tenet 4 đổi thành "Nhiều option, mặc định an toàn".
- *Evidence*: câu trả lời của chủ dự án ngày 21/12/2026.
- *Consequences*:
  - Lệch có chủ ý so với nguyên lý config tối thiểu của Pi. Pi để người dùng viết package; Pikawatch cho cả option lẫn package.
  - Số key config tăng. Mỗi key có schema, giá trị mặc định và một dòng giải thích. Lệnh `init` sinh config mẫu có chú thích.
  - Mỗi option có ca test cho giá trị mặc định. Option nới ranh giới có ca test riêng.
  - Option cũ đã bỏ theo ADR khác (ví dụ `steward.onSensitive` theo [ADR-21](0021-no-push-verb.md)) không tự quay lại. Muốn thêm lại thì cần ADR.
