# ADR-6. Danh tính có sẵn tùy chọn trong cấu hình (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: Pi né việc phình cấu hình; extension là cách mở rộng chính (R2, R4).
- *Quyết định*: `commentPrefix`, `commentFooter`, `commitTrailers`, `gitAuthor` có sẵn trong resource, mặc định rỗng. Phần cài đặt vẫn là extension danh tính có sẵn, thay được (0 dòng sửa lõi).
- *Hệ quả*: thêm 4 khóa cấu hình; đổi lại người dùng không phải viết code cho nhu cầu phổ biến.
