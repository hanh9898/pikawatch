# ADR-6. Identity là tùy chọn có sẵn trong config (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: Pi tránh để config phình to. Extension là cách mở rộng chính (R2, R4).
- *Decision*: `commentPrefix`, `commentFooter`, `commitTrailers`, `gitAuthor` có sẵn trong resource, mặc định rỗng. Phần implementation vẫn là một extension identity có sẵn và thay được (0 dòng sửa core).
- *Consequences*: thêm 4 config key. Đổi lại, người dùng không phải viết code cho nhu cầu phổ biến.
