# ADR-20. Extension là code được tin như chính bản cài; scope của token do operator chọn (hanh chốt 21/12/2026)

*Không thay ADR nào. Làm rõ [ADR-18](0018-closed-verb-list.md): closed verb list là design discipline, không phải security boundary.*

- *Context*:
  - Extension chạy trong process của core, nên cầm được token và gọi forge trực tiếp được. Closed verb list chỉ ràng buộc được extension tử tế.
  - Milestone 0.3 cho các đội dùng chung package extension. Macro chưa nói extension được nạp từ đâu. Nếu nạp được từ repo, thì ai merge được vào default branch cũng chạy được code với token của bot.
  - Pi và extension, quote gốc ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 1:
    - Pi nạp extension vào chính process của nó, không sandbox (R17).
    - Pi coi kiểm soát trong process là "security theater" (R3'), và coi nội dung trong repo là đầu vào không tin được (R7).
    - Pi không tự giới hạn credential. Khi có người đề xuất thêm config quản lý tập trung, thành viên repo trả lời rằng người triển khai nên tự giới hạn credential (R3'').
- *Decision*:
  - Extension là code được tin như chính bản cài. Chỉ operator cài, và phải pin phiên bản.
  - Không bao giờ nạp extension từ repo đang được review. File trong repo chỉ đóng góp dữ liệu: luật, threshold, và lựa chọn trong các extension đã cài.
  - Closed verb list ([ADR-18](0018-closed-verb-list.md)) giữ nguyên, như một design discipline. Tài liệu không gọi nó là security boundary.
  - Scope của token do operator chọn. Sản phẩm không đòi scope nào, và chạy với token operator đưa. Ví dụ: `watch` theo dõi MR được giao trên nhiều dự án, nên cần token rộng hơn một dự án.
  - Tài liệu nói rõ hệ quả: core và mọi extension làm được mọi điều token cho phép.
  - Hướng dẫn cài chỉ cách thu hẹp cho ai muốn. Tra ngày 21/12/2026:
    - GitLab có project access token. Token này chỉ dùng được trong một dự án và mang identity của bot ([GitLab Docs](https://docs.gitlab.com/user/project/settings/project_access_tokens)).
    - GitLab có fine-grained personal access token. Blog của GitLab ghi tính năng này chính thức từ bản 19.2; tài liệu cũ hơn ghi là beta ([GitLab Docs](https://docs.gitlab.com/auth/tokens/fine_grained_access_tokens/), [blog](https://about.gitlab.com/blog/fine-grained-pats/)).
    - GitHub có fine-grained personal access token, giới hạn được theo repo ([GitHub blog](https://github.blog/2022-10-18-introducing-fine-grained-personal-access-tokens-for-github/)).
  - Package dùng chung ở 0.3 gồm resource và extension. Operator cài và pin nó như một package npm.
- *Evidence*: chưa có.
- *Consequences*:
  - Malicious extension làm được mọi điều token cho phép. Hướng dẫn cài phải nói rõ điều này.
  - Operator đưa token rộng thì malicious extension cũng có quyền rộng. Đó là lựa chọn của operator, giống việc chọn cài extension nào.
