# ADR-4. Marker ẩn trong comment, bật mặc định (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: cần nhận ra comment của bot sau crash. Nhận diện bằng tác giả và vị trí không dùng được khi đăng bằng tài khoản cá nhân.
- *Decision*: mỗi comment mang `<!-- pikawatch:<key> -->`. Marker bật mặc định và tắt được trong identity config.
- *Evidence*: flag tắt marker tốn +1 dòng code core. Tắt marker trên máy chạy CI không giữ cache thì comment đã đóng bị đăng lại; trên máy giữ cache thì không. Số đo ở [`pi-audit-report.md`](../strategy/pi-audit-report.md) mục 2.
- *Consequences*: nguồn comment có một trace mà máy đọc được. Điều này hơi mâu thuẫn với "không ép dấu vết". Người dùng tắt được marker khi chạy local hoặc webhook (có cache), và khi đó chấp nhận rủi ro duplicate sau crash. Shell không cho tắt ở run mode CI.
