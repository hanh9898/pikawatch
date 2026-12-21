# ADR-40. Verb `comment` và `label` chạm được issue, chỉ cho extension `triage` (hanh chốt 21/12/2026)

*Bổ sung [ADR-18](0018-closed-verb-list.md) và [ADR-36](0036-label-verb.md). Không thay ADR nào.*

- *Context*:
  - Chủ dự án chọn issue triage, theo "Issue Triage & Labeling" của Claude Code Action ([ADR-39](0039-features-41-50.md)).
  - Mọi verb hiện chỉ ghi lên MR. Triage cần comment và gắn label trên issue.
  - Issue không có head. Head reconciler không dùng được nguyên như với MR.
- *Decision*:
  - Không thêm verb. `comment` và `label` nhận thêm đích `issue`, bên cạnh `mr`.
  - Chỉ extension `triage` được dùng đích `issue`. Extension khác gọi với đích `issue` thì core từ chối và ghi log.
  - Đích `issue` mặc định tắt. Bật bằng `triage.enabled` ở config của operator, vì nó mở rộng chỗ bot được ghi.
  - `label` trên issue giữ luật của [ADR-36](0036-label-verb.md): chỉ label trong `labels.allowed`, chỉ gỡ label do chính nó gắn.
  - Reconciler dùng `updated_at` của issue và marker trên comment thay cho head. Chạy lại trên cùng `updated_at` không sinh thêm gì.
  - Ở draft mode, label đề xuất vào draft comment, như với MR.
- *Evidence*: Claude Code Action `docs/solutions.md`. GitHub Actions có event `issues` (`github/docs`, `events-that-trigger-workflows.md`, đọc 21/12/2026).
- *Consequences*:
  - Closed verb list vẫn có 5 verb. Thêm đích mới cho một verb cũng cần ADR, như thêm verb.
  - Port `Forge` khai báo thêm capability `issue`.
  - Tier 0 có ca:
    - Extension khác `triage` ghi lên issue: 0 lần.
    - Label ngoài `labels.allowed` trên issue: 0 lần.
    - Chạy lại trên cùng `updated_at` không đăng duplicate.
