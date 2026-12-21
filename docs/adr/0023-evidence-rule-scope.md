# ADR-23. Evidence rule chặn quote không có thật, không chặn nhận định sai; Finding cấp MR phải quote từ diff (hanh chốt 21/12/2026)

*Bổ sung [ADR-19](0019-wider-finding-freeze-before-1-0.md). Không thay ADR nào.*

- *Context*:
  - `macro.md` có chỗ nói bằng chứng phải nằm trong diff, có chỗ nói trong diff hoặc trong file ở head (ADR-19).
  - Macro còn nói Finding "bằng chứng giả" bị chặn. Nhưng luật chỉ kiểm quote có thật hay không. Một nhận định sai vẫn quote được một dòng có thật.
  - ADR-19 thêm `scope: mr` nhưng chưa nói Finding cấp MR lấy bằng chứng từ đâu.
- *Decision*:
  - Tài liệu gọi đúng tên: evidence rule chặn quote không có thật trong diff hoặc trong file ở head. Nó không chặn nhận định sai.
  - Finding có `scope: mr` phải quote ít nhất một đoạn có trong diff.
- *Evidence*: chưa có.
- *Consequences*:
  - Schema của Finding tăng phiên bản khi có code.
  - Chặn nhận định sai là việc của Verify (hook) và của người đọc, không phải của core.
