# ADR-23. Luật bằng chứng chặn trích dẫn không có thật, không chặn nhận định sai; Finding cấp MR phải trích từ diff (hanh chốt 21/12/2026)

*Bổ sung [ADR-19](0019-wider-finding-freeze-before-1-0.md). Không thay ADR nào.*

- *Bối cảnh*:
  - `macro.md` nói ở một chỗ bằng chứng phải nằm trong diff, ở chỗ khác là trong diff hoặc trong tệp ở head (ADR-19).
  - Macro còn nói Finding "bằng chứng giả" bị chặn. Luật chỉ kiểm đoạn trích có thật hay không. Một nhận định sai vẫn trích được một dòng có thật.
  - ADR-19 thêm `scope: mr` nhưng chưa nói Finding cấp MR lấy bằng chứng từ đâu.
- *Quyết định*:
  - Tài liệu gọi đúng tên: luật bằng chứng chặn đoạn trích không có thật trong diff hoặc trong tệp ở head. Nó không chặn nhận định sai.
  - Finding có `scope: mr` phải trích ít nhất một đoạn có trong diff.
- *Bằng chứng*: chưa có.
- *Hệ quả*:
  - Schema của Finding tăng phiên bản khi có mã.
  - Chặn nhận định sai thuộc về Verify (hook) và về người đọc, không thuộc lõi.
