# ADR-25. Credential của engine giữ như Pi, kể cả OAuth thuê bao Claude; rủi ro điều khoản ghi rõ (hanh chốt 21/12/2026)

*Thay hệ quả "[chưa tra]" về OAuth thuê bao của [ADR-12](0012-run-modes-and-agent-engines-in-0-1.md). Không thay quyết định nào khác của ADR-12.*

- *Bối cảnh*, tra ngày 21/12/2026:
  - Pi: README của `packages/ai` liệt kê "Anthropic (Claude Pro/Max subscription)" trong mục OAuth Providers ([pi-ai README](https://github.com/earendil-works/pi/blob/main/packages/ai/README.md), nhánh `main`).
  - Coding agent Pi tự chạy luồng đăng nhập: "Pi guides you through its OAuth or API-key flow and saves the resulting credential in auth.json" ([providers.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/providers.md)).
  - Trang Subscriptions của coding agent Pi không có thuê bao Claude, và ghi "Check the provider's own terms." ([subscriptions.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/subscriptions.md)). Tài liệu không nói lý do vắng Claude.
  - Anthropic ([Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)):
    - "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users."
    - "developers may not collect, store, or intermediate Claude.ai credentials or session tokens".
    - Ngoại lệ: người dùng đăng nhập "the unmodified Claude Code binary with their own Claude subscription".
    - Hạn mức của gói "assume ordinary, individual usage". Trang không nói về CI hay chạy không người canh.
  - Người dùng đầu tiên dùng thuê bao Claude do công ty cấp ([ADR-12](0012-run-modes-and-agent-engines-in-0-1.md)).
- *Quyết định*:
  - Pikawatch giữ credential của engine như Pi: lệnh đăng nhập của vỏ và tệp `auth.json` ngoài git, gồm API key và OAuth thuê bao, kể cả thuê bao Claude.
  - Vỏ đưa credential của model vào hộp của engine. Token forge không bao giờ vào hộp.
  - Pikawatch không đánh giá điều khoản thay người dùng. Như Pi, tài liệu cài đặt nói người dùng tự đọc điều khoản của hãng, và trích nguyên văn các câu của Anthropic ở trên.
  - Mẫu `ci` và `webhook` vẫn mặc định dùng API key.
- *Bằng chứng*: các trang ở trên.
- *Hệ quả*:
  - Đây là rủi ro người vận hành và dự án chấp nhận: điều khoản Anthropic hiện hành không cho bên thứ ba lưu credential Claude.ai.
  - Cách dùng thuê bao Claude nằm trong ngoại lệ của điều khoản: engine bọc bản Claude Code gốc mà người dùng tự đăng nhập, và vỏ không giữ credential đó ([ADR-26](0026-wrap-existing-coding-agents.md)). Tài liệu cài đặt chỉ cách này.
  - `micro.md` ghi chỗ giữ credential và đoạn trích điều khoản.
