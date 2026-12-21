# ADR-33. Forge writer có thêm verb `description` cho Describe (hanh chốt 21/12/2026)

*Bổ sung [ADR-18](0018-closed-verb-list.md) và [ADR-21](0021-no-push-verb.md). Không thay ADR nào.*

- *Context*:
  - Sau [ADR-21](0021-no-push-verb.md), closed verb list còn 3 verb: `comment`, `resolve`, `status`.
  - `/describe` của PR-Agent mặc định sửa thẳng mô tả PR. Nó giữ phần tác giả đã viết (`add_original_user_description=true`) và không đổi title (`generate_ai_title=false`). Đăng thành comment là option (`publish_description_as_comment=false`).
  - Chủ dự án chọn thêm verb sửa mô tả MR, thay vì chỉ đăng comment.
- *Decision*:
  - Thêm verb thứ 4: `description`. Verb này ghi một vùng có marker trong mô tả MR. Phần ngoài vùng marker do tác giả viết thì không bị đổi.
  - Extension `describe`, mặc định tắt (non-goal "không bật sẵn đầu ra trang trí MR"). Option:
    - `describe.target: description | comment`, mặc định `description`.
    - `describe.title: keep | suggest`, mặc định `keep`. `suggest` ghi title đề xuất vào vùng marker, không đổi title.
  - Ở draft mode (tài khoản cá nhân), `description` không ghi thẳng. Nó thành một draft comment chứa nội dung đề xuất.
  - Mô tả MR không phải Finding. Evidence rule không áp cho nó.
- *Evidence*: config PR-Agent ở trên. Số dòng sửa core của `description` chưa đo, sẽ đo khi dựng core, như ADR-18 đòi.
- *Consequences*:
  - Closed verb list là `comment`, `resolve`, `status`, `description`. Thêm verb thứ 5 vẫn cần ADR.
  - Port `Forge` khai báo thêm capability `description`.
  - Tier 0 có ca: verb `description` không đổi phần ngoài vùng marker. Ở draft mode, nó không ghi thẳng.
