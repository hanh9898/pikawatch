# ADR-17. Kiểm hợp đồng theo port thay cho ma trận tổ hợp (hanh chốt 21/12/2026)

*Thay phần "ma trận là hợp đồng kiểm chứng" của [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md). Phần còn lại của ADR-12 giữ nguyên.*

- *Bối cảnh*:
  - ADR-12 đòi một ca phát lại cho mỗi ô của ma trận forge × engine × chế độ chạy × credential. Với 3 forge, 3 engine, 4 chế độ và 2 credential là 72 ô.
  - Mỗi lần nâng một engine hay sửa một forge phải chạy lại cả bảng. Chi phí tăng theo tích.
- *Quyết định*:
  - Mỗi port (`Trigger`, `Engine`, `Forge`) có một bộ kiểm hợp đồng chạy với fake.
  - Mỗi adapter chỉ phải qua bộ kiểm của port mình. Chi phí tăng theo tổng.
  - Giữ thêm vài ca đầu-cuối thật: mỗi forge một ca, mỗi mức tin cậy ([ADR-15](0015-two-trust-levels.md)) một ca.
- *Bằng chứng*: chưa có.
- *Hệ quả*: thêm một engine hay forge chỉ cần qua bộ kiểm của port tương ứng.
