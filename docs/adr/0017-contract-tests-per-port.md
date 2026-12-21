# ADR-17. Contract test theo port thay cho ma trận tổ hợp (hanh chốt 21/12/2026)

*Thay phần "ma trận là verification contract" của [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md). Phần còn lại của ADR-12 giữ nguyên.*

- *Context*:
  - ADR-12 đòi một ca replay cho mỗi ô của ma trận forge × engine × run mode × credential. Với 3 forge, 3 engine, 4 run mode và 2 credential là 72 ô.
  - Mỗi lần nâng một engine hay sửa một forge là phải chạy lại cả bảng. Chi phí tăng theo tích.
- *Decision*:
  - Mỗi port (`Trigger`, `Engine`, `Forge`) có một contract test chạy với fake.
  - Mỗi adapter chỉ phải qua contract test của port mình. Chi phí tăng theo tổng.
  - Giữ thêm vài ca end-to-end thật: mỗi forge một ca, mỗi trust level ([ADR-15](0015-two-trust-levels.md)) một ca.
- *Evidence*: chưa có.
- *Consequences*: thêm một engine hay forge chỉ cần qua contract test của port tương ứng.
