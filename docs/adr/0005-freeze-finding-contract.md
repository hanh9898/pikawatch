# ADR-5. Freeze Finding contract tối thiểu ở 0.1 (hanh chốt 18/12/2026)

*Tách từ `macro.md`, phụ lục ADR.*

- *Context*: Pi phá backward compatibility nhiều lần và coi đó là cái giá nên trả (R9).
- *Decision*: ở 0.1 chỉ freeze `path`, `line`, `body`, `evidence`, `ext`. Mọi field khác vào `ext`.
- *Evidence*: không extension nào cần field ngoài 5 field này. Dedupe chỉ cần path và evidence.
- *Consequences*: người viết extension sớm có contract ổn định. Đổi lại, core không hiểu các field giàu thêm.
