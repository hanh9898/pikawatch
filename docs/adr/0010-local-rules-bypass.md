# ADR-10. Thử luật local bằng cách bypass "luật chỉ từ default branch", chỉ ở run mode local

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: ADR-3 chỉ nạp luật từ default branch để MR author không đổi được luật. Người viết luật cần thử luật mới trước khi merge. Pi không gặp bài này vì người chạy Pi luôn là người được tin.
- *Decision*: `pikawatch review --rules <file>` bọc forge reader, trả về file local thay cho file ở default branch. Shell chỉ cho flag này ở run mode `local`, và luôn đăng dạng draft. Ở `ci` và `webhook`, shell từ chối và thoát với lỗi.
- *Evidence*: 0 dòng sửa core (bọc adapter); sẽ đo khi dựng shell. Rủi ro nếu không chặn ở CI: ai sửa được file CI trong MR sẽ dùng flag này để thay luật.
- *Consequences*: invariant "luật chỉ từ default branch" được giữ ở mọi run mode có người không được tin. Ở run mode local, người chạy chính là người được tin, giống Pi.
