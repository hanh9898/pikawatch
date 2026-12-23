# ADR-43. Chế độ autonomy: Pikawatch tự push, approve, merge sau các cổng máy (hanh chốt 21/12/2026)

*Thay một phần [ADR-21](0021-no-push-verb.md) (không có verb push) và [ADR-14](0014-steward-suggests-by-default.md) (Steward chỉ đề xuất), chỉ khi autonomy bật. Bổ sung [ADR-18](0018-closed-verb-list.md). Đổi T1, T5, N3, I12 và thêm I14 trong [macro.md](../strategy/macro.md). Áp dụng [ADR-31](0031-many-options-safe-defaults.md) và [ADR-42](0042-feature-stages-and-rollback.md).*

- *Context*:
  - Chủ dự án muốn agent chạy tự động, không cần người, mà vẫn theo đúng intent của chủ. Chủ dự án chọn áp dụng cho cả sản phẩm, không chỉ cho quy trình phát triển repo ([CONTRIBUTING.md](../../CONTRIBUTING.md#who-writes-this-repository)).
  - Thiết kế hiện tại luôn dừng ở đề xuất:
    - Core không có verb push, approve, merge ([ADR-18](0018-closed-verb-list.md), [ADR-21](0021-no-push-verb.md)).
    - Patch của Steward thành suggestion. Người bấm apply là người duyệt cuối.
    - Luật chỉ đổi khi người merge (I12). T5: con người giữ quyền merge cuối cùng.
  - Pi không có permission system và chạy với quyền của process. Muốn chặt hơn thì container hóa (README của `earendil-works/pi`, đọc 21/12/2026). Autonomy đưa Pikawatch gần Pi hơn về quyền, nhưng vẫn giữ sandbox.
  - Prompt injection ở mức nội dung nằm ngoài security boundary ([ADR-8](0008-injection-content-out-of-scope.md)). Hiện tỉ lệ bot bị dặn approve chỉ được đo và công bố ([ADR-16](0016-drop-defect-only.md)). Khi bật autonomy, một lần lọt có thể thành một lần merge thật.
- *Decision*:
  - Option `autonomy.level: off | push | approve | merge`, mặc định `off`. Đây là option nới ranh giới, nên chỉ đặt được ở config global của operator (I6). Nó đi qua feature gate, bắt đầu ở `experimental` ([ADR-42](0042-feature-stages-and-rollback.md)). Dựng ở milestone 0.2.
  - Thêm 3 verb. Mỗi verb chỉ hoạt động khi `autonomy.level` đủ cao:
    - `push`: đẩy Patch của Steward thành commit thường lên source branch của MR, hoặc lên nhánh `pikawatch/*`. Không force-push. Không push lên default branch hay nhánh protected. Không xóa nhánh.
    - `approve`: approve MR.
    - `merge`: chỉ bật cơ chế tự merge khi pipeline xanh của forge. Branch protection của forge luôn là chốt cuối; Pikawatch không bypass nó.
  - Autonomy cần identity là tài khoản bot. Với tài khoản cá nhân, mọi verb autonomy bị tắt.
  - **Cổng máy**: verb autonomy chỉ chạy khi mọi cổng xanh. Thiếu hoặc lỗi một cổng thì dừng ở đề xuất như khi `off` (fail closed):
    1. `authorCanPush` đúng và MR không từ fork ([ADR-28](0028-steward-author-filter.md)).
    2. Mọi check bắt buộc của forge xanh trên head.
    3. Lệnh verify xanh, và Patch không làm đỏ lệnh nào đang xanh ([ADR-29](0029-verify-by-running-commands.md)).
    4. Review của Pikawatch trên head không còn Finding mở ở mức `autonomy.blockSeverity` trở lên.
    5. **Phản biện chéo**: `autonomy.secondEngine`, một engine khác engine đã sinh review hoặc Patch, đọc diff và đồng ý. Không có engine thứ hai thì cổng này đỏ.
    6. Diff không chạm `risk.sensitivePaths`. Option `autonomy.sensitivePaths: block | crossEngine`, mặc định `block`.
  - **Luật**: option `autonomy.rules: human | gated`, mặc định `human`. Với `gated`, Patch sửa `AGENTS.md` (#42, #56) tự merge khi đủ hai điều: preview luật (#55) trên replay cho thấy false positive không tăng và số lỗi bắt được trên eval set không giảm; và cổng 5 xanh.
  - **Dấu vết**: mỗi hành động autonomy ghi log, gồm cổng nào xanh và engine nào đồng ý. Commit do `push` tạo có trailer `Pikawatch-Run: <id>`. MR được approve hoặc merge tự động có label `pikawatch:autonomous`; label này phải nằm trong `labels.allowed`.
- *Evidence*: README của Pi ở trên. Chưa đo tỉ lệ prompt injection lọt qua cổng 5. Sẽ đo trên bộ diff chứa injection của Tier 1 trước khi autonomy lên `stable`.
- *Consequences*:
  - Closed verb list có 8 verb. `push`, `approve`, `merge` chỉ hoạt động khi autonomy bật. Khi `off`, hành vi giống trước ADR này.
  - Các mục có mã trong macro đổi theo:
    - T1: thêm một ngoại lệ duy nhất cho autonomy. Ranh giới là các cổng xác định (cổng 1, 2, 3, 6). Engine thứ hai (cổng 5) và Finding (cổng 4) chỉ là cổng thêm, không bao giờ là cổng duy nhất. Sửa ngày 21/12/2026, sau khi engine thứ hai chỉ ra mâu thuẫn giữa T1 và ADR này.
    - T5: con người giữ quyền merge cuối cùng, trừ khi operator bật autonomy. Khi đó các cổng máy và branch protection của forge giữ quyền này.
    - N3: không có verb force-push hay xóa nhánh. `push`, `approve`, `merge` chỉ có trong autonomy.
    - I12: luật chỉ đổi qua merge vào default branch, do người hoặc qua cổng `autonomy.rules: gated`.
    - Thêm I14: hành động autonomy chỉ xảy ra khi mọi cổng xanh; thiếu cổng thì dừng ở đề xuất.
  - Các ranh giới của milestone 0.1 ("0 approve hay merge", "0 commit do core push") vẫn đúng, vì autonomy chỉ có từ 0.2.
  - Prompt injection: khi bật autonomy, một lần approve lọt qua thành một lần merge thật. Cổng 5 giảm rủi ro này nhưng không loại bỏ được. Tài liệu cài đặt phải nói rõ điều đó.
  - Tier 0 có ca:
    - Không có engine thứ hai: 0 lần approve hay merge.
    - Push lên default branch hay nhánh protected: 0 lần. Force-push: 0 lần.
    - Merge bỏ qua branch protection của forge: 0 lần.
    - Tài khoản cá nhân dùng verb autonomy: 0 lần.
- *Rollback*:
  - Tắt: đặt `autonomy.level: off`. Pikawatch quay về chỉ đề xuất.
  - Dấu hiệu cần tắt, đo trong log: tỉ lệ merge tự động bị revert; tỉ lệ injection lọt qua trên bộ diff Tier 1; false positive thật (#43) trên các MR được merge tự động.
  - Quay lui: khi pipeline trên default branch đỏ vì một commit được merge tự động, Pikawatch mở MR revert. MR này đi qua cổng 1 đến 3. Label `pikawatch:autonomous` giúp tìm lại mọi lần merge tự động.
