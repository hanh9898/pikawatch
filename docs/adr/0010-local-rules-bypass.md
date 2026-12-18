# ADR-10. Thử luật cục bộ vòng qua "luật chỉ từ nhánh mặc định", chỉ ở chế độ cục bộ

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: ADR-3 chỉ nạp luật từ nhánh mặc định để tác giả MR không đổi được luật. Người viết luật cần thử luật mới trước khi merge. Pi không có bài này vì người chạy Pi luôn là người được tin.
- *Quyết định*: `pikawatch review --rules <tệp>` bọc bên đọc forge, trả tệp cục bộ thay cho tệp ở nhánh mặc định. Vỏ chỉ cho cờ này ở chế độ `local`, luôn ra nháp; ở `ci` và `webhook` thì từ chối và thoát lỗi.
- *Bằng chứng*: 0 dòng sửa lõi (bọc adapter); sẽ đo khi dựng vỏ. Rủi ro nếu không chặn ở CI: ai sửa được tệp CI trong MR sẽ dùng cờ này để thay luật.
- *Hệ quả*: bất biến "luật chỉ từ nhánh mặc định" giữ ở mọi chế độ có người không được tin; ở chế độ cục bộ, người chạy chính là người được tin, giống Pi.
