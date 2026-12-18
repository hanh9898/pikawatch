# ADR-5. Đóng băng hợp đồng Finding tối thiểu ở 0.1 (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Bối cảnh*: Pi phá tương thích nhiều lần và coi đó là cái giá nên trả (R9).
- *Quyết định*: ở 0.1 chỉ đóng băng `path`, `line`, `body`, `evidence`, `ext`. Mọi trường khác vào `ext`.
- *Bằng chứng*: không extension nào cần trường ngoài 5 trường này; dedupe chỉ cần path và bằng chứng.
- *Hệ quả*: người viết extension có hợp đồng ổn định sớm; trường giàu thêm không được lõi hiểu.
