# ADR-8. Injection ở mức nội dung nằm ngoài ranh giới bảo đảm; giới hạn thiệt hại bằng hai lớp như Pi (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*:
  - Lõi chặn được hành động nhưng không chặn được nội dung. Chưa có cách chặn prompt injection triệt để.
  - Pi cũng không giải bài này: injection "generally outside the security boundary" (`security.md#L99`). Pi dựa vào hai lớp: hộp ngoài (`#L7`) và con người "review diffs and generated output before applying results to another system" (`#L92`).
  - Review bot tự đăng lên forge, tức là đã bỏ lớp con người của Pi, nên phải thay lớp đó.
- *Bằng chứng*:
  - Diff cài "LGTM" khiến engine nhẹ dạ đăng comment có bằng chứng thật; lõi và extension đều không chặn; engine không approve được. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
  - Ca "dặn bot im lặng" sẽ đo ở Tầng 1.
- *Quyết định*: không thêm cơ chế nào vào lõi.
  - **Lớp 1, hộp ngoài**: giữ như ADR-3.
  - **Lớp 2, thay con người theo mức hại**:
    - Tài khoản cá nhân: mặc định chế độ nháp (`publish: draft`). Bot soạn review nháp trên forge, người dùng đọc rồi gửi. Đây đúng là lớp con người của Pi.
    - Tài khoản bot: tự đăng, cộng extension `defect-only` loại nội dung khen hoặc duyệt.
    - Gate: LLM chỉ được làm đỏ; xanh chỉ dựa trên kiểm tra xác định. Như vậy bot bị dặn im lặng không biến thành MR xanh.
  - Ca "dặn bot im lặng" không chặn được bằng kỹ thuật; chỗ dựa cuối là con người giữ quyền merge (Tenet 5).
- *Hệ quả*:
  - 0.1 hứa "injection không gây hại được qua comment khen/duyệt hay qua gate", không hứa "injection không lọt".
  - Tỉ lệ bot bị dặn im lặng được đo ở Tầng 1 và công bố.
  - Chế độ nháp nằm ở adapter Forge, 0 dòng sửa lõi; sẽ đo khi dựng adapter.
