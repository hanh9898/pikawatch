# ADR-20. Extension là mã được tin như chính bản cài; thiệt hại giới hạn bằng phạm vi token (hanh chốt 21/12/2026)

*Không thay ADR nào. Làm rõ [ADR-18](0018-closed-verb-list.md): danh sách động từ đóng là kỷ luật thiết kế, không phải ranh giới an toàn.*

- *Bối cảnh*:
  - Extension chạy trong tiến trình lõi, nên cầm được token và gọi forge trực tiếp được. Danh sách động từ đóng chỉ ràng buộc extension tử tế.
  - Mốc 0.3 cho các đội dùng chung gói extension. Macro chưa nói extension được nạp từ đâu. Nếu nạp được từ repo, ai merge được vào nhánh mặc định cũng chạy được mã với token của bot.
  - Pi nạp extension vào chính tiến trình, không sandbox (R17). Pi coi kiểm soát trong tiến trình là "security theater" (R3'), coi nội dung trong repo là đầu vào không tin được (R7), và giới hạn thiệt hại bằng cách thu hẹp credential (R3''). Trích nguồn ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 1.
- *Quyết định*:
  - Extension là mã được tin như chính bản cài. Chỉ người vận hành cài, và phải ghim phiên bản.
  - Không bao giờ nạp extension từ repo đang được review. Tệp trong repo chỉ đóng góp dữ liệu: luật, ngưỡng, và chọn trong các extension đã cài.
  - Danh sách động từ đóng ([ADR-18](0018-closed-verb-list.md)) giữ nguyên, như kỷ luật thiết kế. Tài liệu không gọi nó là ranh giới an toàn.
  - Thiệt hại giới hạn bằng token: token của lõi có phạm vi một dự án, với quyền thấp nhất đủ để comment, đóng thread và đặt trạng thái.
  - Gói dùng chung ở 0.3 gồm resource và extension. Người vận hành cài và ghim nó như một gói npm.
- *Bằng chứng*: chưa có.
- *Hệ quả*:
  - Extension xấu làm được mọi điều token cho phép. Hướng dẫn cài phải nói rõ điều này.
  - `pikawatch doctor` nên báo khi token có quyền rộng hơn mức cần [chưa tra API của từng forge].
