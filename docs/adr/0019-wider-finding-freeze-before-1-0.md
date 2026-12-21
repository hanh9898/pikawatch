# ADR-19. Mở rộng Finding contract; freeze trước 1.0 thay vì ở 0.1 (hanh chốt 21/12/2026)

*Thay [ADR-5](0005-freeze-finding-contract.md).*

- *Context*:
  - ADR-5 freeze `path`, `line`, `body`, `evidence`, `ext` ở 0.1.
  - Contract này chỉ cho một dòng. Không có finding cấp file hay cấp MR, ví dụ "thiếu test". Bằng chứng phải nằm trong diff, nên không báo được lỗi liên file, như đổi chữ ký hàm làm hỏng nơi gọi.
  - `ext` không cứu được: core không đọc `ext`, mà evidence rule nằm trong core.
  - Freeze ở 0.1 là freeze khi chưa có người dùng thật.
- *Decision*:
  - Finding gồm `path`, `range` (`start`, `end`), `scope` (`line | file | mr`), `body`, `evidence`, `ext`.
  - `evidence` là quote nguyên văn có trong diff, hoặc trong một file ở head của MR.
  - Contract freeze trước khi lên 1.0. Trong 0.x, mỗi lần đổi có ADR mới và tăng phiên bản schema.
- *Evidence*: chưa có.
- *Consequences*:
  - Evidence rule trong core phải đọc được file ở head, không chỉ diff.
  - Extension viết cho 0.x có thể gãy khi Finding đổi. Mỗi lần bump schema có ghi chú nâng cấp đi kèm.
