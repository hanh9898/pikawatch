# ADR-15. Luật của vỏ suy từ hai mức tin cậy, không theo từng chế độ chạy (hanh chốt 21/12/2026)

*Thay cách [ADR-10](0010-local-rules-bypass.md) và [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md) gắn luật vào từng chế độ chạy. Bốn chế độ chạy giữ nguyên.*

- *Bối cảnh*:
  - Vỏ đang quyết nhiều luật theo bốn chế độ (`local`, `watch`, `ci`, `webhook`): dò hộp, cờ `--rules`, tắt marker, mặc định `publish`, loại credential khuyến nghị. Các luật nằm rải rác trong bảng đánh đổi.
  - ADR-10 đã chỉ ra quy tắc thật: có người không được tin điều khiển lượt chạy hay không.
- *Quyết định*: vỏ chỉ phân hai mức.
  - **Người vận hành**: `local`, `watch`. Người chạy là người được tin, giống Pi. Cho phép `--rules`, cho tắt marker, khuyến nghị được OAuth thuê bao.
  - **Sự kiện bên ngoài**: `ci`, `webhook`. Lượt chạy do sự kiện từ forge kích hoạt. Từ chối `--rules`, không cho tắt marker, mẫu mặc định dùng API key.
  - Luật không phụ thuộc mức: không có hộp thì đăng ở chế độ nháp; tài khoản cá nhân mặc định nháp.
- *Bằng chứng*: chưa có.
- *Hệ quả*:
  - Thêm chế độ chạy mới chỉ cần nói nó thuộc mức nào.
  - `watch` được dùng `--rules`. Luật vẫn không lấy từ nhánh MR, nên tác giả MR không đổi được luật.
