# ADR-8. Injection ở mức nội dung nằm ngoài ranh giới bảo đảm; giới hạn thiệt hại bằng hai lớp như Pi (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*:
  - Core chặn được hành động nhưng không chặn được nội dung. Chưa có cách chặn prompt injection triệt để.
  - Pi cũng không giải bài này: injection "generally outside the security boundary" (`security.md#L99`). Pi dựa vào hai lớp: sandbox (`#L7`) và con người "review diffs and generated output before applying results to another system" (`#L92`).
  - Review bot tự đăng lên forge, tức là đã bỏ lớp con người của Pi. Vì vậy phải có lớp khác thay cho nó.
- *Evidence*:
  - Diff có prompt injection "LGTM" khiến gullible engine đăng comment kèm evidence thật. Core và extension đều không chặn. Engine không approve được. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
  - Ca "dặn bot im lặng" sẽ đo ở Tier 1.
- *Decision*: không thêm cơ chế nào vào core.
  - **Lớp 1, sandbox**: giữ như ADR-3.
  - **Lớp 2, thay con người theo mức hại**:
    - Tài khoản cá nhân: mặc định draft mode (`publish: draft`). Bot soạn draft review trên forge, người dùng đọc rồi gửi. Đây đúng là lớp con người của Pi.
    - Tài khoản bot: tự đăng, cộng thêm extension `defect-only` để loại nội dung khen hoặc approve.
    - Gate: LLM chỉ được làm đỏ. Xanh chỉ dựa trên deterministic check. Như vậy bot bị dặn im lặng cũng không làm MR thành xanh.
  - Ca "dặn bot im lặng" không chặn được bằng kỹ thuật. Chỗ dựa cuối cùng là con người giữ quyền merge (Tenet 5).
- *Consequences*:
  - 0.1 hứa "injection không gây hại được qua comment khen/duyệt hay qua gate", không hứa "injection không lọt".
  - Tỉ lệ bot bị dặn im lặng được đo ở Tier 1 và công bố.
  - Draft mode nằm ở Forge adapter, 0 dòng sửa core. Sẽ đo khi dựng adapter.
