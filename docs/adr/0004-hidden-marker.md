# ADR-4. Marker ẩn trong comment, bật mặc định (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: cần nhận ra comment của bot sau crash. Nhận diện bằng tác giả và vị trí không dùng được khi đăng bằng tài khoản cá nhân.
- *Quyết định*: mỗi comment mang `<!-- pikawatch:<key> -->`, bật mặc định, tắt được trong cấu hình danh tính.
- *Bằng chứng*: cờ tắt marker tốn +1 dòng code lõi. Tắt marker trên máy chạy CI không giữ cache thì comment đã đóng bị đăng lại; trên máy giữ cache thì không. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Hệ quả*: có một dấu vết máy đọc được trong nguồn comment, mâu thuẫn nhẹ với "không ép dấu vết". Người dùng tắt được khi chạy cục bộ hoặc webhook (có cache), khi đó chấp nhận rủi ro trùng sau crash. Vỏ không cho tắt ở chế độ CI.
