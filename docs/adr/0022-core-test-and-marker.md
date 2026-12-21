# ADR-22. Marker thuộc reconciler; dedupe và lỗi thời là hook mặc định; phép thử lõi giữ 3 bất biến (hanh chốt 21/12/2026)

*Không thay ADR nào. Sửa phép thử lõi trong `macro.md`, và làm rõ [ADR-1](0001-reconciler-in-core.md) cùng [ADR-4](0004-hidden-marker.md).*

- *Bối cảnh*:
  - Phép thử lõi trong macro đòi: xóa hết extension có sẵn mà vẫn "không trùng, không lỗi thời, không đăng thiếu bằng chứng, không đăng sai head".
  - Nhưng dedupe và đánh dấu lỗi thời là extension. Xóa chúng đi thì không còn gì đánh dấu lỗi thời.
  - Macro xếp marker vào danh sách extension, trong khi `micro.md` đặt nó trong lõi (`Deps.marker`) và ADR-4 đo được +1 dòng lõi.
  - Ở prototype, dedupe và lỗi thời là hook thay được, với 0 dòng lõi. Hook này đưa số comment trùng từ 56 về 0 và số comment lỗi thời từ 22 về 0 ([`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2 và 3).
- *Quyết định*:
  - Marker thuộc reconciler trong lõi. Bật mặc định; chỉ tắt được ở mức người vận hành ([ADR-15](0015-two-trust-levels.md)).
  - Dedupe theo nội dung và đánh dấu lỗi thời là hook mặc định, thay được (R6).
  - Phép thử lõi: xóa hết extension có sẵn mà vẫn giữ 3 bất biến: không đăng thiếu bằng chứng, không đăng sai head, chạy lại trên cùng head không ghi thêm.
- *Bằng chứng*: số đo của prototype ở trên.
- *Hệ quả*:
  - Lõi không lớn thêm.
  - Không trùng và không lỗi thời giữa các head là việc của hook mặc định. Thay hook đó là nhận trách nhiệm này.
