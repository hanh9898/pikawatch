# ADR-20. Extension là mã được tin như chính bản cài; phạm vi token do người vận hành chọn (hanh chốt 21/12/2026)

*Không thay ADR nào. Làm rõ [ADR-18](0018-closed-verb-list.md): danh sách động từ đóng là kỷ luật thiết kế, không phải ranh giới an toàn.*

- *Bối cảnh*:
  - Extension chạy trong tiến trình lõi, nên cầm được token và gọi forge trực tiếp được. Danh sách động từ đóng chỉ ràng buộc extension tử tế.
  - Mốc 0.3 cho các đội dùng chung gói extension. Macro chưa nói extension được nạp từ đâu. Nếu nạp được từ repo, ai merge được vào nhánh mặc định cũng chạy được mã với token của bot.
  - Pi nạp extension vào chính tiến trình, không sandbox (R17). Pi coi kiểm soát trong tiến trình là "security theater" (R3'), và coi nội dung trong repo là đầu vào không tin được (R7). Pi không tự giới hạn credential: khi được đề xuất thêm cấu hình quản lý tập trung, thành viên repo trả lời rằng người triển khai nên tự giới hạn credential (R3''). Trích nguồn ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 1.
- *Quyết định*:
  - Extension là mã được tin như chính bản cài. Chỉ người vận hành cài, và phải ghim phiên bản.
  - Không bao giờ nạp extension từ repo đang được review. Tệp trong repo chỉ đóng góp dữ liệu: luật, ngưỡng, và chọn trong các extension đã cài.
  - Danh sách động từ đóng ([ADR-18](0018-closed-verb-list.md)) giữ nguyên, như kỷ luật thiết kế. Tài liệu không gọi nó là ranh giới an toàn.
  - Phạm vi token do người vận hành chọn. Sản phẩm không đòi phạm vi nào, và chạy với token người vận hành đưa. Ví dụ: `watch` theo dõi MR được giao trên nhiều dự án, nên cần token rộng hơn một dự án.
  - Tài liệu nói rõ hệ quả: lõi và mọi extension làm được mọi điều token cho phép.
  - Hướng dẫn cài chỉ cách thu hẹp cho ai muốn. Tra ngày 21/12/2026:
    - GitLab có project access token, chỉ dùng được trong một dự án, mang danh tính bot ([GitLab Docs](https://docs.gitlab.com/user/project/settings/project_access_tokens)).
    - GitLab có token cá nhân fine-grained. Blog của GitLab ghi tính năng này chính thức từ bản 19.2; tài liệu cũ hơn ghi là beta ([GitLab Docs](https://docs.gitlab.com/auth/tokens/fine_grained_access_tokens/), [blog](https://about.gitlab.com/blog/fine-grained-pats/)).
    - GitHub có token cá nhân fine-grained giới hạn được theo repo ([GitHub blog](https://github.blog/2022-10-18-introducing-fine-grained-personal-access-tokens-for-github/)).
  - Gói dùng chung ở 0.3 gồm resource và extension. Người vận hành cài và ghim nó như một gói npm.
- *Bằng chứng*: chưa có.
- *Hệ quả*:
  - Extension xấu làm được mọi điều token cho phép. Hướng dẫn cài phải nói rõ điều này.
  - Người vận hành đưa token rộng thì extension xấu cũng có quyền rộng. Đó là lựa chọn của người vận hành, giống việc chọn cài extension nào.
