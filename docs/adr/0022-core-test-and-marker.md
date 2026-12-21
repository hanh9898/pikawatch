# ADR-22. Marker thuộc reconciler; dedupe và lỗi thời là hook mặc định; phép thử lõi giữ 3 bất biến (hanh chốt 21/12/2026)

*Không thay ADR nào. Sửa phép thử lõi trong `macro.md`, và làm rõ [ADR-1](0001-reconciler-in-core.md) cùng [ADR-4](0004-hidden-marker.md).*

- *Bối cảnh*:
  - Phép thử lõi trong macro đòi: xóa hết extension có sẵn mà vẫn "không trùng, không lỗi thời, không đăng thiếu bằng chứng, không đăng sai head".
  - Nhưng dedupe và đánh dấu lỗi thời là extension. Xóa chúng đi thì không còn gì đánh dấu lỗi thời.
  - Macro xếp marker vào danh sách extension, trong khi `micro.md` đặt nó trong lõi (`Deps.marker`).
  - Số đo của prototype ([`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2):
    - Marker vào lõi tốn +9/−1 dòng, và đưa số comment trùng sau crash từ 9 về 0. Cờ tắt marker tốn thêm +1 dòng ([ADR-4](0004-hidden-marker.md)).
    - Dedupe và đánh dấu lỗi thời là hook, sửa lõi 0 dòng.
    - Replay PR thật, chỉ lõi, engine diễn đạt khác nhau: 56 comment trùng, 22 comment lỗi thời, 0 lần ghi thừa do sự kiện lặp hay đến muộn. Lõi cộng 4 hook (verify, dedupe, cap, danh tính): 0 trùng, 0 lỗi thời. Số đo này không tách riêng phần của hook dedupe.
- *Quyết định*:
  - Marker thuộc reconciler trong lõi. Bật mặc định; chỉ tắt được ở mức người vận hành ([ADR-15](0015-two-trust-levels.md)).
  - Dedupe theo nội dung và đánh dấu lỗi thời là hook mặc định, thay được (R6).
  - Phép thử lõi: xóa hết extension có sẵn mà vẫn giữ 3 bất biến: không đăng thiếu bằng chứng, không đăng sai head, sự kiện gửi lặp hay đến muộn không ghi thêm.
  - Ca chưa đo: crash giữa lượt đăng, rồi engine chạy lại trên cùng head và diễn đạt khác. Khóa marker băm cả nội dung, nên ca này có thể sinh comment trùng. Ca này vào bộ Tầng 0 trước khi phép thử được coi là đạt.
- *Bằng chứng*: số đo của prototype ở trên; ca crash với engine diễn đạt khác chưa đo.
- *Hệ quả*:
  - Lõi không lớn thêm.
  - Không trùng và không lỗi thời giữa các head là việc của hook mặc định. Thay hook đó là nhận trách nhiệm này.
