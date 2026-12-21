# ADR-19. Mở rộng hợp đồng Finding; đóng băng trước 1.0 thay vì ở 0.1 (hanh chốt 21/12/2026)

*Thay [ADR-5](0005-freeze-finding-contract.md).*

- *Bối cảnh*:
  - ADR-5 đóng băng `path`, `line`, `body`, `evidence`, `ext` ở 0.1.
  - Hợp đồng này chỉ cho một dòng. Không có finding cấp tệp hay cấp MR, ví dụ "thiếu test". Bằng chứng phải nằm trong diff, nên lỗi liên tệp (đổi chữ ký hàm làm hỏng nơi gọi) không báo được.
  - `ext` không cứu được: lõi không đọc `ext`, mà luật bằng chứng nằm trong lõi.
  - Đóng băng ở 0.1 là đóng băng khi chưa có người dùng thật.
- *Quyết định*:
  - Finding gồm `path`, `range` (`start`, `end`), `scope` (`line | file | mr`), `body`, `evidence`, `ext`.
  - `evidence` là đoạn trích nguyên văn có trong diff, hoặc trong một tệp ở head của MR.
  - Hợp đồng đóng băng trước khi lên 1.0. Trong 0.x, mỗi lần đổi có ADR mới và tăng phiên bản schema.
- *Bằng chứng*: chưa có.
- *Hệ quả*:
  - Luật bằng chứng trong lõi phải đọc được tệp ở head, không chỉ diff.
  - Extension viết cho 0.x có thể gãy khi Finding đổi; ghi chú nâng cấp đi cùng mỗi lần bump schema.
