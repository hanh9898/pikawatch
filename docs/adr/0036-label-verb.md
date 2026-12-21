# ADR-36. Forge writer có thêm verb `label` (hanh chốt 21/12/2026)

*Bổ sung [ADR-18](0018-closed-verb-list.md) và [ADR-33](0033-description-verb.md). Không thay ADR nào.*

- *Context*:
  - Chủ dự án chọn có labels như `/generate_labels` của PR-Agent ([ADR-35](0035-next-ten-pr-agent-features.md)).
  - Closed verb list sau [ADR-33](0033-description-verb.md) có 4 verb: `comment`, `resolve`, `status`, `description`. Không verb nào gắn label.
  - Label có thể kích hoạt automation của đội, ví dụ một pipeline deploy chạy khi MR có label `deploy`.
- *Decision*:
  - Thêm verb thứ 5: `label`. Verb này thêm hoặc gỡ label trên MR.
  - Chỉ gắn được label nằm trong `labels.allowed`, đặt ở config của operator. Danh sách rỗng thì verb không làm gì.
  - Pikawatch chỉ gỡ label mà chính nó đã gắn.
  - Extension `labels`, mặc định tắt. Option `labels.kinds: [effort, security, custom]`. `custom` dùng mô tả label trong resource, như custom labels của PR-Agent.
  - Ở draft mode (tài khoản cá nhân), `label` không ghi thẳng. Label đề xuất vào draft comment.
- *Evidence*: config PR-Agent ở ADR-35. Số dòng sửa core của `label` chưa đo, sẽ đo khi dựng core.
- *Consequences*:
  - Closed verb list là `comment`, `resolve`, `status`, `description`, `label`. Thêm verb thứ 6 vẫn cần ADR.
  - Port `Forge` khai báo thêm capability `label`.
  - Tier 0 có ca: label ngoài `labels.allowed` không được gắn, và label người khác gắn không bị gỡ.
