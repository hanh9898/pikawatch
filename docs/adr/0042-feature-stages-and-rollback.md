# ADR-42. Tính năng mới đi qua feature gate; ADR mới có mục Rollback (hanh chốt 21/12/2026)

*Bổ sung [ADR-31](0031-many-options-safe-defaults.md). Thêm bất biến I13 vào bảng bất biến của [macro.md](../strategy/macro.md#bất-biến-kiểm-được). Không thay ADR nào.*

- *Context*:
  - Từ ADR-32 đến ADR-41, Pikawatch nhận 58 tính năng. Chưa có luật nào nói một tính năng mới chín tới đâu thì được coi là ổn định, hay được bật mặc định.
  - Các ADR tính năng chưa trả lời: tắt tính năng thế nào, đo bằng gì để biết cần tắt, và quay lui những gì nó đã ghi lên forge.
  - Nguồn (đọc 21/12/2026):
    - Rust, `rustc-dev-guide/src/stabilization-guide.md`: tính năng nằm sau feature gate; muốn ổn định thì viết stabilization report tóm tắt các quyết định và chỗ lệch so với RFC đã chấp nhận, rồi team bỏ phiếu final comment period bằng `@rfcbot fcp merge`.
    - Kubernetes, `sig-architecture/production-readiness.md`: Production Readiness Review đảm bảo tính năng quan sát được, scale được, hỗ trợ được, và "can be disabled or rolled back" khi gây lỗi. Review do một nhóm ngoài SIG làm.
- *Decision*:
  - **Ba stage**: `experimental`, `stable`, `deprecated`.
  - **Vào ở `experimental`**: mọi tính năng mới (extension, option, lệnh, adapter) bắt đầu ở `experimental`, mặc định tắt. Bật bằng `features.<tên>: true`.
    - Tính năng có option nới ranh giới an toàn thì `features.<tên>` chỉ đặt được ở config của operator, như [ADR-31](0031-many-options-safe-defaults.md).
    - Không qua feature gate: core (C1–C5) và các ranh giới an toàn bắt buộc, ví dụ xác thực webhook, sandbox, evidence rule.
    - Tính năng `experimental` không có cam kết tương thích. Tên option và hành vi đổi được mà không cần ADR; mỗi lần đổi có một dòng trong `CHANGELOG.md`.
    - Log và lệnh `config` ghi stage của mỗi tính năng đang bật. Không ghi lên MR (N9).
  - **Lên `stable`** cần một PR có stabilization report, gồm 4 phần:
    1. Các quyết định và chỗ lệch so với ADR gốc.
    2. Số đo: eval, tỉ lệ false positive thật ([ADR-39](0039-features-41-50.md)) nếu tính năng đăng lên MR, token và thời gian mỗi run.
    3. Rollback: đã thử tắt, và đã thử quay lui những gì tính năng ghi lên forge.
    4. Tài liệu và contract test.
    - Chủ dự án duyệt PR này. Khi có thêm maintainer, PR cần thêm một maintainer khác ngoài người viết báo cáo, theo kiểu nhóm ngoài của Kubernetes.
    - Sau khi `stable`, mọi thay đổi theo ngưỡng ADR ở [adr/README.md](README.md#khi-nào-cần-adr). Bật mặc định một tính năng `stable` cũng cần ADR.
  - **`deprecated`**: tính năng vẫn chạy, log và `doctor` cảnh báo. Bị gỡ ở milestone 0.x kế tiếp.
  - **Milestone và stage là hai trục khác nhau**: milestone nói khi nào tính năng được dựng, stage nói nó chín tới đâu. 10 tính năng cốt lõi của [ADR-32](0032-core-parity-with-pr-agent.md) phải ở `stable` thì milestone 0.1 mới đóng. Tính năng khác được đóng milestone ở `experimental`.
  - **ADR có thêm nhãn *Rollback***: từ ADR này trở đi, dạng cố định là Context, Decision, Evidence, Consequences, Rollback. Mục Rollback trả lời 3 câu:
    - Tắt bằng gì.
    - Dấu hiệu nào cho thấy cần tắt, đo bằng gì.
    - Quay lui những gì đã ghi lên forge (comment, label, status, mô tả MR) thế nào.
  - ADR cũ không sửa. Câu hỏi rollback của chúng được trả lời trong stabilization report.
- *Evidence*: hai nguồn ở trên.
- *Consequences*:
  - Bảng bất biến có thêm I13: tính năng mới vào ở `experimental`, tắt mặc định; lên `stable` cần stabilization report. Kiểm bằng review bot, ngay bây giờ.
  - Ngưỡng ADR có thêm một dòng "không cần ADR": đổi hoặc bỏ tính năng `experimental`.
  - Settings có thêm khóa `features`. File bề mặt API, khi có code, ghi stage của từng tính năng.
  - Mỗi tính năng phải có cách tắt. Tính năng ghi lên forge phải có cách quay lui. Tính năng nào không quay lui được thì stabilization report phải nói rõ.
- *Rollback*:
  - Tắt: viết ADR mới bỏ feature gate. Các tính năng đang `experimental` khi đó coi như `stable` ở trạng thái hiện có.
  - Dấu hiệu cần tắt: không có tính năng nào lên được `stable` qua hai milestone liên tiếp, đo bằng số stabilization report được duyệt.
  - Quay lui: chỉ đổi tài liệu và config, không có gì ghi lên forge.
