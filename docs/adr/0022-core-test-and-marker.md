# ADR-22. Marker thuộc reconciler; dedupe và đánh dấu stale là hook mặc định; core test giữ 3 invariant (hanh chốt 21/12/2026)

*Không thay ADR nào. Sửa core test trong `macro.md`, và làm rõ [ADR-1](0001-reconciler-in-core.md) cùng [ADR-4](0004-hidden-marker.md).*

- *Context*:
  - Core test trong macro đòi: xóa hết extension có sẵn mà vẫn "không trùng, không lỗi thời, không đăng thiếu bằng chứng, không đăng sai head".
  - Nhưng dedupe và đánh dấu stale là extension. Xóa chúng đi thì không còn gì đánh dấu stale.
  - Macro xếp marker vào danh sách extension, trong khi `micro.md` đặt nó trong core (`Deps.marker`).
  - Số đo của prototype ([`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2):
    - Đưa marker vào core tốn +9/−1 dòng, và đưa số comment duplicate sau crash từ 9 về 0. Cờ tắt marker tốn thêm +1 dòng ([ADR-4](0004-hidden-marker.md)).
    - Dedupe và đánh dấu stale là hook, sửa core 0 dòng.
    - Replay PR thật, chỉ có core, engine diễn đạt khác nhau: 56 comment duplicate, 22 comment stale, 0 lần ghi thừa do duplicate event hay late event.
    - Core cộng 4 hook (verify, dedupe, cap, identity): 0 duplicate, 0 stale. Số đo này không tách riêng phần của hook dedupe.
- *Decision*:
  - Marker thuộc reconciler trong core. Marker bật mặc định, và chỉ tắt được ở mức operator ([ADR-15](0015-two-trust-levels.md)).
  - Dedupe theo nội dung và đánh dấu stale là hook mặc định, thay được (R6).
  - Core test: xóa hết extension có sẵn mà vẫn giữ 3 invariant. Một: không đăng thiếu bằng chứng. Hai: không đăng sai head. Ba: duplicate event hay late event không ghi thêm.
  - Ca chưa đo: crash giữa lúc đang đăng, rồi engine chạy lại trên cùng head và diễn đạt khác. Key của marker băm cả nội dung, nên ca này có thể sinh comment duplicate. Ca này vào Tier 0 trước khi core test được coi là đạt.
- *Evidence*: số đo của prototype ở trên. Ca crash với engine diễn đạt khác chưa đo.
- *Consequences*:
  - Core không lớn thêm.
  - Không duplicate và không stale giữa các head là việc của hook mặc định. Ai thay hook đó là nhận trách nhiệm này.
