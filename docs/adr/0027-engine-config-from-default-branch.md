# ADR-27. Tệp cấu hình của engine trên nhánh MR được thay bằng bản ở nhánh mặc định (hanh chốt 21/12/2026)

*Bổ sung [ADR-3](0003-no-trust-user-input.md) và [ADR-20](0020-extensions-are-trusted-code.md). Không thay ADR nào.*

- *Bối cảnh*, tra ngày 21/12/2026:
  - Engine chạy trong worktree ở head của MR, nên tự nạp tệp cấu hình của nhánh MR.
  - Pi: "Context files such as `AGENTS.override.md`, `AGENTS.md`, and `CLAUDE.md` load regardless of project trust unless you disable context loading." Khi tin dự án, Pi còn nạp `.pi/extensions`, skill, prompt và `.pi/SYSTEM.md` của repo ([security.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/security.md)).
  - Vì vậy một MR sửa `AGENTS.md` là đổi được cách bot review MR đó, ở cả bốn chế độ. Điều này trái với lời hứa "MR sửa luật không đổi được cách bot review chính nó" trong `macro.md`.
  - Cách các công cụ khác xử lý:
    - Claude Code Action: "it restores a fixed list of Claude configuration paths from the PR base branch before starting Claude", gồm `.claude/`, `.mcp.json`, `.claude.json`, `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`. Bản của PR được để riêng trong `.claude-pr/`, chỉ để đọc. Với tác giả không có quyền ghi, các tệp này lấy từ nhánh mặc định ([docs/security.md](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md)).
    - PR-Agent: `repo_context_from_default_branch = true` theo mặc định, với chú thích "trusts only default-branch content" ([configuration.toml](https://github.com/The-PR-Agent/pr-agent/blob/main/pr_agent/settings/configuration.toml)).
- *Quyết định*:
  - Trước khi giao job, vỏ thay trong worktree các đường dẫn mà adapter engine khai báo bằng bản ở nhánh mặc định, cùng commit mà bộ nạp luật đọc. Đường dẫn không có ở nhánh mặc định thì bị xóa.
  - Thay đổi của MR trên các tệp đó vẫn nằm trong diff, nên engine vẫn review được chúng như nội dung.
  - Mỗi adapter engine khai báo danh sách của mình. Pi: `AGENTS.md`, `AGENTS.override.md`, `CLAUDE.md`, `.pi/`, `.agents/`. Claude Code: danh sách mà Claude Code Action dùng.
  - Áp cho cả bốn chế độ. Ở `ci`, người đẩy được nhánh nguồn vẫn sửa được pipeline ([ADR-24](0024-ci-mode-boundary.md)); quyết định này chỉ chặn nội dung diff.
- *Bằng chứng*: các trang ở trên.
- *Hệ quả*:
  - Bộ kiểm hợp đồng của port `Engine` có ca: MR sửa tệp cấu hình của engine không đổi được đầu vào của engine.
  - Sửa tệp cấu hình của engine chỉ có hiệu lực sau khi merge vào nhánh mặc định, như luật.
