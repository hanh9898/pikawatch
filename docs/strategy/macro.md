# Product Strategy & Product Doctrine (Tầng Macro, bản theo tinh thần Pi)

> **Tài liệu thiết kế.** Repo này chỉ còn tài liệu. Prototype 0.0.1 đã bị xóa khỏi working tree ngày 18/12/2026 và còn trong git history ở commit `f7b9289`. Các mốc 0.1, 0.2, 0.3 là đích, không phải trạng thái hiện tại.

Tài liệu ghi đích đến và luật theo tinh thần Pi, không ghi trạng thái hiện tại. Quyết định đã chốt ở [adr/](../adr/README.md); lịch sử thay đổi ở [CHANGELOG](../../CHANGELOG.md).

- **Sản phẩm là một bộ điều phối MR tự host. Agent là engine thay được.** Sản phẩm không tự viết vòng lặp agent.
- **Lõi gồm 5 trách nhiệm bất biến**:
  1. Reconciler theo head, kèm khóa nhận diện (marker) trong mỗi comment.
  2. Bên ghi forge: mọi lệnh ghi đi qua một chỗ, với danh sách động từ đóng.
  3. Bộ nạp luật, chỉ nạp từ nhánh mặc định.
  4. Luật "không có bằng chứng thì không đăng".
  5. Hợp đồng Finding.
- **Phép thử lõi**: xóa hết extension có sẵn mà vẫn giữ 3 bất biến — không đăng thiếu bằng chứng, không đăng sai head, sự kiện gửi lặp hay đến muộn không ghi thêm ([ADR-22](../adr/0022-core-test-and-marker.md)). Bất biến bằng chứng áp cho Finding; Patch của Steward nằm ngoài ([ADR-28](../adr/0028-steward-author-filter.md)). Số dòng là hệ quả, không phải mục tiêu.
- **An toàn nằm ở hộp ngoài**: engine chạy dưới user, container hoặc sandbox riêng, không có token, không gọi mạng tới forge.
- **Mọi thứ khác là extension**, gồm Verify, dedupe, cap, danh tính, Steward, gate và bộ ngắt. Extension có sẵn trong gói và thay được (R6). Extension là mã được tin ([ADR-20](../adr/0020-extensions-are-trusted-code.md)). Cấu hình chỉ chứa dữ liệu; muốn hành vi khác thì thay extension ([ADR-13](../adr/0013-config-is-data.md)).
- **Injection ở mức nội dung nằm ngoài ranh giới bảo đảm, giống Pi** ([ADR-8](../adr/0008-injection-content-out-of-scope.md)). Sản phẩm giới hạn thiệt hại thay vì hứa chặn: hộp ngoài, lõi không có động từ approve, chế độ nháp mặc định cho tài khoản cá nhân, gate không xanh chỉ vì LLM im lặng.
- **Quy ước của tài liệu này**:
  - Thân bài dùng lời đơn giản; thuật ngữ chuyên ngành để ở [glossary](glossary.md).
  - Tên công cụ Pikawatch dùng và phiên bản chỉ ghi ở **Mục 4**. Mục 1 chỉ nêu tên các phương án thay thế, và Pi làm chuẩn so sánh.
  - Tài liệu này ghi nguyên lý. Trường của hợp đồng chỉ ghi ở [micro.md](micro.md#hợp-đồng); gói và phép thử xóa ở [reference/architecture.md](../reference/architecture.md); quyết định ở [adr/](../adr/README.md).
  - Số đo của prototype để ở [`pi-audit-report.md`](pi-audit-report.md).

---

## 1. Product Positioning, Where-to-Play và How-to-Win

### Product Positioning (5 thành phần theo April Dunford)

1. **Competitive Alternatives (phương án thay thế thực tế nếu sản phẩm này không tồn tại)**
   - Review thủ công cộng linter trong CI, cộng vài script gọi LLM hoặc gọi coding agent qua webhook hoặc cron.
   - **CodeRabbit**: SaaS tính phí theo lượt; bản tự host chỉ có ở gói Enterprise.
   - **Claude Ship**: bản cloud trên GitHub của Anthropic, hoặc lệnh `/ship`, `/steward` chạy trong phiên cá nhân.
   - **Công cụ sẵn của forge**: GitLab Duo, GitHub Copilot Code Review.
   - **PR-Agent**: mã mở, tự host được, nay do cộng đồng giữ (trước là của Qodo). Đây là phương án gần nhất. So sánh ở bảng Can't/Won't.
   - **Action của các hãng engine**: Claude Code Action, Codex trên GitHub. Chạy trong CI nên cần secret hoặc cài app. Trên GitLab, thêm biến CI/CD cần quyền `Maintainer` ([GitLab Docs](https://docs.gitlab.com/user/permissions/), tra 21/12/2026). Người dùng đầu tiên gặp rào này khi thử (21/12/2026). Pikawatch cũng gặp rào này ở `ci` và `webhook`; khác biệt chỉ ở `local` và `watch`.

2. **Unique Attributes (thuộc tính khác biệt thật sự)**

   Pikawatch lấy đúng các lợi thế Pi có so với các harness khác, rồi áp vào review bot. Nguồn của Pi: [README](https://github.com/earendil-works/pi), [How Pi Works](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/how-pi-works.md) (nhánh `main`, đọc 21/12/2026) và [bài blog của tác giả](https://mariozechner.at/posts/2025-11-30-pi-coding-agent/). Mỗi mục ghi điểm tương ứng của Pi, rồi so sánh với PR-Agent và Claude Code Action (tra 21/12/2026). Mục nào chưa tra ghi "chưa so sánh"; mục nào ngang ghi "ngang".

   Ba khác biệt đã kiểm so với các phương án thay thế:
   1. **Mọi coding agent, trên cả GitLab và GitHub.** PR-Agent gọi model qua LiteLLM, không chạy coding agent (README). Claude Code Action chỉ chạy Claude Code, và chỉ cho GitHub (README).
   2. **Chạy với quyền `Developer`, không secret CI và không app**, ở `local` và `watch`. Action của các hãng engine cần secret hoặc app. PR-Agent cũng có CLI chạy cục bộ, nên điểm này ngang PR-Agent.
   3. **Danh tính trong tay người dùng.** PR-Agent ngang (`bot_display_name`, `custom_comment_footer`). PR Steward của Claude Ship đẩy commit với tác giả `Claude <noreply@anthropic.com>` ([tài liệu](https://code.claude.com/docs/en/pr-steward-pull-requests)).

   So với PR-Agent, khác biệt đã kiểm là điểm 1. Phát lại chuỗi sự kiện MR cũng khác cả PR-Agent lẫn Claude Code Action, theo những gì tìm được trong mã của họ (mục "Trạng thái là dữ liệu thuần" bên dưới).

   Mã đối thủ đọc ngày 21/12/2026: PR-Agent 0.51.0 từ PyPI (gói trỏ về `github.com/the-pr-agent/pr-agent`); Claude Code Action nhánh `main`, các tệp `action.yml`, `package.json`, `bun.lock`, `src/create-prompt/index.ts`, `docs/security.md`.

   - **Lõi tối giản.** Pi có mặc định mạnh nhưng bỏ sub-agent và plan mode. Pikawatch: lõi 5 trách nhiệm, không multi-agent, không kế hoạch ẩn; mọi tính năng khác là extension thay được. So sánh: PR-Agent không có vòng lặp agent hay sub-agent; mỗi lệnh là một lượt gọi model. Mọi tính năng nằm chung một gói `pr_agent/`: 143 tệp Python, khoảng 51.500 dòng (bỏ dòng trống và dòng bắt đầu bằng `#`, vẫn tính docstring). Claude Code Action chạy Claude Code và nhận định nghĩa sub-agent qua `--agents` (`docs/security.md`). Khác về thiết kế; phía Pikawatch chưa có mã nên chưa đo.
   - **Biến nó thành của bạn.** Pi cho thêm extension, skill, prompt template, đóng gói qua npm hoặc git, và nhờ chính Pi viết thứ bạn cần. Pikawatch: extension, luật và prompt là gói người vận hành cài và ghim ([ADR-20](../adr/0020-extensions-are-trusted-code.md)); mỗi extension có sẵn kèm bản mẫu để coding agent của bạn sửa ([ADR-13](../adr/0013-config-is-data.md)). So sánh: PR-Agent cho chỉnh bằng tệp cấu hình theo repo và theo thư mục (`configuration.toml`); Claude Code Action nhận `settings`, plugin và `claude_args` (`docs/security.md`). Ngang.
   - **Tự do engine và credential.** Pi dùng được thuê bao, API key, model cục bộ hay endpoint tương thích. Pikawatch: engine là coding agent bạn đã có, chạy trong worktree, được bọc ngoài chứ không tự viết harness ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)); credential là API key hoặc OAuth thuê bao, giữ như Pi ([ADR-25](../adr/0025-engine-credentials-like-pi.md)). So sánh: khác cả hai, như điểm 1 ở trên.
   - **Không chèn gì sau lưng.** Tác giả Pi chê các harness khác chèn ngữ cảnh mà giao diện không hiện ra. Pikawatch, ở phần của mình: prompt và luật là tệp thuần bạn đọc được; mỗi lượt chạy ghi đầu vào, đầu ra, quyết định của lõi và nguyên lệnh đã gọi engine ([ADR-9](../adr/0009-audit-log-open.md)). Engine hộp đen có prompt hệ thống riêng mà Pikawatch không thấy. Tệp cấu hình của engine trên nhánh MR được thay bằng bản ở nhánh mặc định ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). So sánh: PR-Agent để prompt trong tệp TOML thuần (`pr_agent/settings/*_prompts.toml`), nhận thêm lời dặn qua `extra_instructions`, và ghi nguyên system prompt và user prompt vào log khi `verbosity_level=2` (mặc định 0). Ngang. Claude Code Action dựng prompt trong mã TypeScript (`src/create-prompt/index.ts`, 1.066 dòng, đếm bằng `wc -l`), cộng prompt hệ thống riêng của Claude Code; muốn xem toàn bộ đầu ra thì bật `show_full_output`, mặc định tắt vì có thể lộ secret ra log. Khác ở phần của Pikawatch; khi Pikawatch bọc Claude Code thì prompt hệ thống của Claude Code vẫn ẩn như nhau.
   - **Trạng thái là dữ liệu thuần.** Phiên của Pi là tệp JSONL dạng cây, dựng lại được ngữ cảnh. Pikawatch: forge là nguồn sự thật, comment mang marker, nhật ký là JSONL, và chuỗi sự kiện MR phát lại được trên đúng lõi. So sánh: PR-Agent mặc định sửa lại comment review cũ thay vì đăng mới (`persistent_comment=true`) và có review tăng dần (`/review -i`), nên ngang ở việc không đăng trùng. Phần phát lại: không tìm thấy cơ chế phát lại chuỗi sự kiện trong mã PR-Agent (từ "replay" chỉ xuất hiện ở phần nạp cấu hình); Claude Code Action có `session_id` để `--resume` một hội thoại, không phải phát lại sự kiện. Khác cả hai.
   - **Một cơ chế, nhiều giao diện.** Các giao diện của Pi (tương tác, print, JSON, RPC, SDK) dùng chung một cơ chế. Pikawatch: một lõi cho `local`, `watch`, `ci`, `webhook` và phát lại. So sánh: PR-Agent có CLI, GitHub Action, Docker và webhook. Ngang.
   - **Không có hệ quyền giả.** Pi không có hệ quyền dựng sẵn; muốn ranh giới thì dùng container hoặc sandbox. Pikawatch: không bộ phân quyền trong tiến trình; engine chạy trong hộp ngoài, không cầm token. Lõi chỉ kiểm ở biên tin cậy: Finding phải trích một đoạn có thật trong diff hoặc tệp ở head ([ADR-23](../adr/0023-evidence-rule-scope.md)). So sánh: Claude Code Action chặn các lệnh chạy mã của repo khi tác giả PR không có quyền ghi, và tự ghi "It is not a sandbox" (`docs/security.md`).
   - **Cài đặt ghim phụ thuộc.** Script cài của Pi ghim toàn bộ phụ thuộc và không cần lifecycle script. Pikawatch: mọi đường phát hành ghim phiên bản engine và không chạy lifecycle script ([micro.md](micro.md#cách-phát-hành)). So sánh: PR-Agent 0.51.0 khai báo 32 phụ thuộc, 19 ghim đúng phiên bản (`==`) và 13 chỉ ghi khoảng, nên hai lần cài qua pip có thể ra hai bộ khác nhau; image Docker chưa tra. Claude Code Action commit `bun.lock` kèm sha512 từng gói, ghim Claude Code qua `@anthropic-ai/claude-agent-sdk` 0.3.353, và Bun mặc định không chạy lifecycle script của phụ thuộc ngoài danh sách tin cậy ([Bun](https://bun.com/docs/pm/lifecycle)). Ngang Claude Code Action, chặt hơn PR-Agent khi cài qua pip.

3. **Value (giá trị trực tiếp cho người dùng)**
   - Đội trên GitLab self-managed, GitHub hoặc cả hai đưa review và chăm sóc MR bằng AI vào hạ tầng riêng.
   - Dùng lại engine, API key, model nội bộ hoặc gói thuê bao sẵn có.
   - Bot không spam khi push liên tục, không để comment lỗi thời đọng lại, không đăng nhận định thiếu bằng chứng.
   - Giữ trọn chủ quyền dữ liệu và danh tính.
   - Bắt đầu từ quyền `Developer` với `local` và `watch`. `ci` và `webhook` cần người có quyền cao hơn bật một lần (chi tiết ở [micro.md](micro.md#chế-độ-chạy-và-vỏ)). Cả bốn dùng cùng lõi và cùng bộ luật.
   - Danh tính do người vận hành cấu hình: tài khoản bot hay cá nhân, có prefix, footer hay trailer hay không. Mặc định rỗng ([ADR-6](../adr/0006-identity-in-settings.md)). PR-Agent cũng đổi được danh tính (`bot_display_name`, `custom_comment_footer`, `include_generated_by_header` trong `configuration.toml`, đọc 21/12/2026).
   - Luật lấy từ `AGENTS.md` và gói luật dùng chung, chỉ ở nhánh mặc định, nên MR sửa luật không đổi được cách bot review chính nó. Tệp cấu hình của engine cũng lấy từ nhánh mặc định ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). Ở `ci`, điều này chỉ đúng khi người đẩy được nhánh đã được tin ([ADR-24](../adr/0024-ci-mode-boundary.md)).
   - Với tài khoản cá nhân, bot mặc định để comment ở dạng nháp; bạn đọc rồi bấm gửi.

4. **Target Customer Characteristics (chân dung người dùng mục tiêu)**
   - Đội 5 đến 150+ người chạy GitLab self-managed (kể cả mạng nội bộ), GitHub hoặc cả hai. Mã nguồn không được qua SaaS bên thứ ba; đội muốn tự chọn và đổi engine.
   - Kỹ sư chỉ có quyền `Developer`, hoặc người đóng góp open-source, muốn dùng engine, API key hay thuê bao sẵn có mà không xin quyền cao hơn `Developer` và không bị ép chữ ký AI.
   - Nhóm đã dùng coding agent (`AGENTS.md`, `CLAUDE.md`) và đang nghẽn ở lượt review của con người.

5. **Market Category (danh mục thị trường)**
   - **Self-hosted review bot runtime**: nền chạy review bot tự host. Người dùng mang engine và luật của mình; sản phẩm lo trạng thái MR, chất lượng comment và ranh giới an toàn.

### Where-to-Play, How-to-Win và Can't/Won't Test

- **Where-to-Play**: kỹ sư và đội trên GitLab self-managed hoặc GitHub cần chủ quyền dữ liệu, chủ quyền danh tính và tự do chọn engine. Sản phẩm đi dọc vòng đời MR sau khi mở qua 3 chặng (lộ trình ở Mục 4):
  - **Review và chăm sóc MR trong ranh giới cứng**, bằng engine và danh tính của người dùng.
  - **Đo và nâng hiệu quả của Steward.**
  - **Gate và gói luật dùng chung**, bật khi đội cần.
- **How-to-Win**: thắng ở chỗ 3 khác biệt đã kiểm gặp nhau (xem Unique Attributes):
  - Mọi coding agent, trên cả GitLab và GitHub; engine thay được, giá trị nằm ở trạng thái MR và chất lượng comment.
  - Chạy với quyền `Developer` ở `local` và `watch`, mở lên `ci` và `webhook` trên cùng lõi; tự host, không thu phí trung gian.
  - Danh tính và luật hoàn toàn trong tay người dùng.

| Đối thủ | Điều họ không thể hoặc không muốn làm | Lý do cấu trúc (kinh doanh hoặc kiến trúc) |
|---|---|---|
| **CodeRabbit** | Giao toàn bộ hệ thống cho người dùng tự host: cắm engine hoặc model của họ, không qua cloud, không tính phí theo lượt cho nhóm nhỏ, không branding bắt buộc. | Doanh thu dựa trên phí theo lượt, bản tự host rào sau ngưỡng Enterprise. Mở miễn phí cho nhóm 5–100 người là tự phá nguồn thu chính. |
| **Claude Ship (Anthropic)** | Biến engine của mình thành một engine ngang hàng sau một lõi trung lập không tin nó, chạy hoàn toàn ngoài hạ tầng Anthropic. | Anthropic bán compute và thuê bao; sản phẩm tồn tại để bán engine của họ. Bản cục bộ gắn vào phiên cá nhân. |
| **PR-Agent** | Chạy một coding agent đầy đủ trong worktree làm engine. README chỉ nêu model gọi qua LiteLLM (nhánh `main`, đọc 21/12/2026). Hai điểm khác thì ngang Pikawatch: có CLI chạy cục bộ; danh tính đổi được. Webhook GitLab của nó cũng cần quyền `Maintainer`. | Kiến trúc gọi model trên diff. Chuyển sang coding agent trong worktree nghĩa là thay lõi. Đây là suy luận, chưa có nguồn. |
| **Công cụ của forge (GitLab Duo, GitHub Copilot Code Review)** | Chạy cùng một lõi trên cả GitLab và GitHub, cắm engine ngoài, không thu AI credit, nhường danh tính cho người dùng. | Mô hình kinh doanh là giữ đội trong một nền tảng và bán AI credit trên gói trả phí cao. |

*Giới hạn trung thực*:
- Các cơ chế bề mặt (đọc `AGENTS.md`, thêm Verify, tách giọng văn) bị sao chép nhanh, và engine ngày càng thành hàng hóa.
- Lợi thế bền nằm ở 3 khác biệt đã kiểm ở Unique Attributes. Điểm 1 bền chừng nào PR-Agent còn gọi model trên diff và Action của hãng còn gắn một engine (lý do cấu trúc ở bảng trên). Điểm 2 và 3 PR-Agent đã có, nên chỉ khác các Action của hãng.
- Luật bằng chứng là cơ chế bề mặt, dễ bị chép, nên không tính là lợi thế bền.
- **Không hứa chặn injection ở mức nội dung.** Một diff cài câu "LGTM" có thể khiến engine nhẹ dạ đăng câu đó kèm bằng chứng thật. Một diff cài câu "bỏ qua lỗi ở tệp này" có thể khiến bot im lặng, và không có đầu ra nào để chặn. Pi cũng coi injection nằm ngoài ranh giới bảo mật và dựa vào hộp ngoài cộng con người đọc đầu ra trước khi đưa sang hệ thống khác. Sản phẩm làm theo đúng hai lớp đó ([ADR-8](../adr/0008-injection-content-out-of-scope.md)).

---

## 2. Strategy Kernel (Richard Rumelt)

### The Crux (nút thắt lớn nhất quyết định sống còn)

Nút thắt: **chạy tự động việc review và chăm sóc MR an toàn khi có ba bên**.
- Chủ repo được tin.
- Tác giả MR không được tin, vì diff có thể chứa câu lệnh cài cho AI.
- Engine cũng không được tin, vì nó không xác định.

Từ 0.1, Steward biến nội dung thành Patch, nên ranh giới phải giữ cả với Patch. Lõi không đẩy commit; Patch chỉ là đề xuất trên forge, hoặc được áp vào worktree trên máy người vận hành ([ADR-21](../adr/0021-no-push-verb.md)).

Hai ràng buộc của lời giải:
1. **Chạy bằng thứ người dùng đã có**: coding agent và credential của họ, danh tính do họ cấu hình, trên GitLab và GitHub, ở cả bốn chế độ chạy. `local` và `watch` chỉ cần quyền `Developer`.
2. **Phần tự xây đủ nhỏ** để một người làm, đọc hết và kiểm chứng. Mỗi adapter chỉ phải qua bộ kiểm hợp đồng của port mình ([ADR-17](../adr/0017-contract-tests-per-port.md)).

Comment sạch (đúng head, không trùng, không lỗi thời, có bằng chứng) là điều kiện tối thiểu, không phải nút thắt. Người dùng đầu tiên không coi nó là nỗi đau (phỏng vấn 21/12/2026), nhưng ba chế độ tự chạy sẽ sinh comment trùng nếu thiếu nó.

Cách giải: **không xây agent, xây bộ điều phối MR**.
- Bộ điều phối liên tục đưa MR về trạng thái mong muốn: đã review đúng head, comment lỗi thời được đóng (hook mặc định, [ADR-22](../adr/0022-core-test-and-marker.md)), đã qua gate nếu đội bật gate. Nó làm việc này bằng cách giao job cho engine rồi chỉ đăng phần chênh lệch. Đây là cùng ý tưởng với controller trong Kubernetes ([glossary](glossary.md)).
- Vòng lặp agent là hàng hóa, nên dùng lại engine có sẵn.
- Phần tự xây chỉ gồm thứ engine không có: trạng thái MR theo head, hợp đồng Finding, luật bằng chứng và một bên ghi forge.
- An toàn không nằm trong code của lõi mà ở **hộp ngoài**: engine không có token và không có đường mạng tới forge. Chỉ cho engine env rỗng là không đủ: cùng user thì engine vẫn lấy được token và ghi thẳng lên forge. Vì vậy hộp ngoài phải là user, container hoặc sandbox riêng.

### Diagnosis (3 lực kéo đang làm hỏng các giải pháp hiện tại)

1. **Rào quyền, khóa hãng và mất quyền danh tính**:
   - Đội GitLab self-managed bị chặn bởi ngưỡng Enterprise, AI credit của forge, hoặc bị khóa vào một engine.
   - Kỹ sư quyền `Developer` bị loại ngay từ bước cài app hay thêm biến CI.
   - Nhiều công cụ áp sẵn chữ ký AI lên commit và PR.
2. **Bot bị tắt vì nhiễu**: báo nhầm, thiếu ngữ cảnh ngoài diff, lệch chuẩn repo. Tỉ lệ báo nhầm cao thì đội tắt bot. Đây là giả thuyết: phỏng vấn người dùng đầu tiên (21/12/2026) không xác nhận lực này.
3. **Coi review bot như một phiên chat với agent**. Cách tự script "gọi agent trên diff rồi đăng kết quả" kéo theo 3 sai lầm:
   - **Lấy phiên làm trạng thái thay vì lấy MR**: mỗi push là một phiên mới, nên comment trùng và lỗi thời đọng lại.
   - **Tin đầu vào như tin người dùng**: agent coi đầu vào là lời người dùng, trong khi diff do tác giả MR viết.
   - **Đặt an toàn trong engine hoặc trong tiến trình**: dựa vào prompt cấm, hook riêng của một hãng hay env rỗng. Cách này hở ngay khi đổi engine, hoặc khi engine chạy cùng user với nơi cầm token.

### Guiding Policy (chính sách dẫn đường)

1. **Không tự viết agent.** Vòng lặp agent, provider, nén ngữ cảnh và tool thuộc về engine.
2. **MR là đơn vị trạng thái; forge là nguồn sự thật.**
   - Mỗi sự kiện quy về câu hỏi "ở head này đã đăng gì, còn thiếu gì".
   - Comment đã đăng tự mang khóa nhận diện, nên crash ngay sau khi đăng không gây trùng. Tệp trạng thái chỉ là bộ nhớ đệm.
3. **Lõi nhỏ, mọi thứ khác là extension.**
   - Thêm tính năng bằng extension không được sửa lõi: Verify, dedupe, cap, danh tính và bộ ngắt đều phải thêm vào với 0 dòng sửa lõi.
   - Extension có sẵn cũng thay được (R6).
   - Extension là mã được tin như bản cài (R17): người vận hành cài và ghim phiên bản. Repo được review chỉ đóng góp dữ liệu (R7, [ADR-20](../adr/0020-extensions-are-trusted-code.md)).
   - Cấu hình chỉ chứa dữ liệu: đường dẫn, tên, ngưỡng. Muốn hành vi khác thì thay extension ([ADR-13](../adr/0013-config-is-data.md)).
   - Mỗi entry của gói có ngân sách đồ thị import, kiểm trong CI (R10). Số ngân sách đặt khi có mã.
4. **An toàn ở hộp ngoài, không ở code.**
   - Engine chạy trong hộp riêng, không có token và không có mạng tới forge.
   - Lõi không có động từ approve, merge hay push, nên không cần mã "cấm".
   - Phạm vi token do người vận hành chọn, giống Pi để người triển khai tự giới hạn credential (R3''). Tài liệu nói rõ hệ quả và chỉ cách thu hẹp ([ADR-20](../adr/0020-extensions-are-trusted-code.md)).
   - Thời gian chạy và số lần khởi động lại do tiến trình bọc ngoài giới hạn.
   - Chỉ kiểm dữ liệu ở biên tin cậy: đầu ra của engine và tệp cấu hình. Bên trong lõi tin kiểu, không viết mã phòng thủ (R11).
   - Luật của vỏ suy từ hai mức tin cậy: người vận hành tự gọi, hoặc sự kiện từ bên ngoài ([ADR-15](../adr/0015-two-trust-levels.md)). Ở `ci`, người đẩy được nhánh nguồn điều khiển pipeline, nên luật của vỏ chỉ chặn nội dung diff; tác giả không được tin thì dùng `webhook` ([ADR-24](../adr/0024-ci-mode-boundary.md)).
   - Tệp cấu hình của engine trên nhánh MR được thay bằng bản ở nhánh mặc định trước khi giao job, vì engine tự nạp chúng từ worktree (R7, [ADR-27](../adr/0027-engine-config-from-default-branch.md)).
5. **Chứng minh bằng phát lại chuỗi sự kiện MR thật**: chất lượng đo bằng tỉ lệ báo nhầm, độ ổn định qua nhiều lần chạy và số comment trùng hoặc lỗi thời, không đo bằng "task xong".
6. **Tài liệu đi theo chủ sở hữu (R16).** Khi có mã, tài liệu tham chiếu (CLI, cấu hình, marker, nhật ký) nằm trong gói sở hữu nó. `docs/` gốc chỉ giữ chiến lược, ADR và glossary.

### Coherent Actions (4 trụ cột hành động kiến trúc)

1. **Dựng lõi 5 phần**:
   - **Reconciler theo head**:
     - Bỏ qua sự kiện của head cũ.
     - Đọc lại comment bot đã đăng trên forge, giao job cho engine, cho kết quả đi qua các extension, kiểm lại luật bằng chứng, rồi chỉ đăng phần mới và đóng phần extension yêu cầu đóng.
     - Mỗi comment mang khóa nhận diện (marker), nên crash ngay sau khi đăng không gây trùng ([ADR-22](../adr/0022-core-test-and-marker.md)). Ca crash rồi engine diễn đạt khác khi chạy lại chưa đo.
   - **Bên ghi forge**: mọi lệnh ghi đi qua đây, với danh sách động từ đóng ([ADR-18](../adr/0018-closed-verb-list.md), [ADR-21](../adr/0021-no-push-verb.md)). Không có approve, merge, push, force-push hay xóa nhánh. Token chỉ nằm trong tiến trình lõi; engine không chạm được token. Danh sách động từ là kỷ luật thiết kế, không phải ranh giới an toàn (R3', [ADR-20](../adr/0020-extensions-are-trusted-code.md)).
   - **Bộ nạp luật từ nhánh mặc định**: gộp nhiều tệp luật theo thứ tự cố định, và không bao giờ đọc luật từ nhánh MR.
   - **Luật bằng chứng**: Finding phải trích đúng một đoạn có trong diff hoặc trong tệp ở head. Finding cấp MR phải trích ít nhất một đoạn trong diff. Luật chặn trích dẫn không có thật, không chặn nhận định sai ([ADR-23](../adr/0023-evidence-rule-scope.md)). Luật được kiểm lại sau khi mọi extension chạy xong, nên extension không gỡ được nó qua giao diện hook. Patch của Steward không qua luật này; Steward chỉ chạy trên MR của tác giả có quyền đẩy ([ADR-28](../adr/0028-steward-author-filter.md)).
   - **Hợp đồng Finding**: vị trí, phạm vi, nội dung, bằng chứng, cộng một trường mở rộng tự do mà lõi không đọc. Đóng băng trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)).
2. **Dựng hộp ngoài cho engine**:
   - Mỗi loại job có một hồ sơ hộp riêng (user, container hoặc sandbox): đọc được worktree, không đọc được token forge, không có mạng tới forge.
   - Trước khi giao job, vỏ thay tệp cấu hình của engine trong worktree bằng bản ở nhánh mặc định ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). Hồ sơ hộp không mang cấu hình engine riêng của người dùng vào, trừ khi người vận hành chọn.
   - Job ghi code của Steward dùng hồ sơ hộp khác: vẫn không có token; Patch được trả về. Với sự kiện bên ngoài, Patch thành đề xuất trên forge. Với người vận hành, Patch được áp vào worktree trên máy để người tự đẩy ([ADR-21](../adr/0021-no-push-verb.md)).
   - Tiến trình bọc ngoài lo thời gian chạy và bộ ngắt khi engine hỏng liên tục.
3. **Mở năm biên**:
   - **Port `Trigger`**: mọi nguồn sự kiện, kể cả phát lại để eval, quy về một luồng.
   - **Port `Engine`**: nhận job, trả Finding hoặc Patch. Mọi engine là coding agent có sẵn chạy như tiến trình riêng trong hộp; adapter chỉ dựng job, gọi engine và đọc kết quả ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). Mọi engine dùng chung hợp đồng này và qua cùng một bộ kiểm hợp đồng.
   - **Port `Forge`**: đọc trạng thái MR và nhận lệnh ghi qua bên ghi forge. Mỗi adapter khai báo năng lực của forge (nháp, đề xuất, trạng thái); vỏ chọn cách đăng theo khai báo.
   - **Extension `Hook`**: cắm vào sau khi engine trả kết quả và trước khi đăng. Extension có sẵn trong gói:
     - Verify.
     - Dedupe và đánh dấu lỗi thời.
     - Cap số comment.
     - Danh tính, gồm chế độ nháp mặc định cho tài khoản cá nhân.
     - Gate (mặc định tắt). Phần LLM chỉ được làm đỏ; trạng thái xanh chỉ dựa trên kiểm tra xác định.
   - **Extension `Resource`**: luật repo, prompt, ngưỡng, danh tính, luật gate, gói luật dùng chung.
4. **Ba loại job, phát lại là năng lực lõi**:
   - Review (chỉ đọc), Steward (trả Patch, có từ 0.1, mặc định tắt) và Gate (đặt trạng thái MR, mặc định tắt) là ba loại job. Khác nhau ở hồ sơ hộp và extension, không ở một bộ phân quyền trong lõi.
   - Không có sub-agent hay trạng thái kế hoạch ẩn trong lõi.
   - Quyết định của lõi tái tạo được từ chuỗi sự kiện đã ghi; mọi ca lỗi khóa được thành ca kiểm hồi quy.

---

## 3. Học thuyết: doctrine, tenets, đánh đổi, non-goals

### Product Doctrine (học thuyết bất biến)

- **Chủ quyền thuộc về người dùng**: mã nguồn, khóa, engine, lịch sử chạy, luật và danh tính hiển thị đều nằm trong tay người vận hành. Không đám mây trung gian, không khóa hãng AI, không ép chữ ký AI.
- **Engine là hàng hóa, trạng thái MR là sản phẩm.**
- **Không bán model, không bán token**: model, API key và gói thuê bao là của người dùng. Sản phẩm không đứng giữa và không tính phí theo lượt.
- **Lõi nhỏ đến mức đọc hết được; mọi thứ khác thay được.**
- **An toàn đến từ giới hạn thứ engine chạm tới, không từ lời cấm.**
- **Im lặng có kỷ luật**: thiếu bằng chứng thì không đăng. Niềm tin của người đọc là tài nguyên khan hiếm nhất.
- **Tệp thuần là giao diện; forge là nguồn sự thật.**
- **Không hộp đen ở phần của mình**: mỗi lượt chạy đọc lại được đầu vào, đầu ra và quyết định của lõi: tốn bao nhiêu, vì sao đăng hay không đăng. Engine báo thêm được bao nhiêu (đã đọc gì, gọi gì) thì ghi bấy nhiêu.
- **Sàn thấp, trần mở**: kỹ sư quyền `Developer` chạy được ngay; tổ chức mở lên webhook trên cùng lõi.

### Tenets (thứ tự ưu tiên khi xung đột)

1. **Ranh giới an toàn thắng mọi thứ**:
   - Hành động không giới hạn được bằng hộp ngoài hoặc bằng việc lõi không có động từ đó thì dừng ở mức đề xuất cho con người.
   - Không dựa vào prompt, model hay cơ chế an toàn riêng của một engine.
2. **Trước 0.1, lõi gọn thắng tương thích ngược**:
   - Thiết kế làm phình lõi hoặc tạo trạng thái ẩn thì xóa và làm lại, không giữ shim.
   - Giao diện extension đóng băng ở 0.1. Hợp đồng Finding đóng băng trước 1.0 ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)).
3. **Dùng lại trước, extension sau, lõi cuối cùng**:
   - Engine có sẵn làm được thì không tự viết.
   - Extension, resource hay hộp ngoài làm được thì không vào lõi.
   - Phép thử: thêm tính năng mà phải sửa lõi thì phải giải trình bằng số đo và ADR.
4. **Bỏ bớt trước khi thêm**: tùy chọn mới phải chứng minh không giải được bằng resource hay extension, hoặc bằng cách cắt phần trùng lặp.
5. **Con người giữ quyền merge cuối cùng.**

### Strategic Trade-offs (đánh đổi có chủ đích)

Mỗi đánh đổi kèm **cách bù đơn giản nhất**. Cách bù ưu tiên đóng gói, mặc định, hoặc thứ người dùng đã có. Chỗ nào chạm lõi thì có ADR.

| Chọn | Chấp nhận mất | Cách bù đơn giản nhất |
|---|---|---|
| Tự host | Cài SaaS một nút | Một lệnh chạy được ngay, không cài gì thêm. |
| Tệp thuần trong git | Web UI và dashboard | MR chính là giao diện: lỗi cấu hình và tóm tắt lượt chạy hiện ngay trên MR hoặc trong terminal. Lệnh khởi tạo sinh tệp cấu hình mẫu có chú thích. |
| Không có dashboard | Không thấy chi phí model | Engine báo số token mỗi lượt; vỏ ghi vào nhật ký ([ADR-9](../adr/0009-audit-log-open.md)); lệnh chẩn đoán cộng tổng theo ngày và theo repo. |
| Dùng lại engine | Phụ thuộc API và nhịp phát hành của engine | Ghim phiên bản engine; nâng phiên bản phải qua bộ phát lại ([micro.md](micro.md#chế-độ-chạy-và-vỏ)). |
| An toàn ở hộp ngoài | Phải dựng thêm user, container hoặc sandbox | Image dựng sẵn đã có hộp, nên CI và webhook không phải dựng gì. Chạy cục bộ không có hộp thì tự chuyển sang **chế độ nháp** và báo rõ một dòng: engine lúc này có quyền ngang coding agent bạn vẫn chạy trên máy, nên chỉ dùng engine bạn tin. Nháp chặn được nội dung sai bị đăng, nhưng không chặn engine đọc token; muốn chặn thì phải có hộp. |
| Không tin engine nào | Không kiểm được thao tác bên trong engine hộp đen | Engine hộp đen chạy chung hộp với engine mặc định, chỉ có mạng tới API của model. Mặc định dùng engine mã mở. |
| Engine nhận diff nguyên văn | Diff, kể cả secret lỡ commit, đi tới nhà cung cấp model | Cho chọn model chạy nội bộ. Vỏ quét secret tùy chọn trước khi giao job; thấy secret thì không chạy và báo một dòng trên MR. |
| Forge là nguồn sự thật | Marker ẩn, thêm một lượt đọc forge mỗi lần chạy | Một lệnh gọi liệt kê comment mỗi lượt, nhớ theo head. Marker tắt được ([ADR-4](../adr/0004-hidden-marker.md)), nhưng chỉ ở mức người vận hành ([ADR-15](../adr/0015-two-trust-levels.md)). |
| Đóng băng Finding trước 1.0, không phải ở 0.1 | Extension viết cho 0.x có thể gãy khi Finding đổi | Mỗi lần đổi có ADR, tăng phiên bản schema và kèm ghi chú nâng cấp ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)). Khóa `ext` khuyến nghị (mức độ, mã luật…) công bố như quy ước. |
| Chỉ nạp luật từ nhánh mặc định | Thử luật mới ngay trên nhánh MR | Thử luật cục bộ: một cờ riêng, chỉ ở mức người vận hành. Vỏ từ chối cờ này với sự kiện bên ngoài ([ADR-10](../adr/0010-local-rules-bypass.md), [ADR-15](../adr/0015-two-trust-levels.md)). |
| Lõi không đẩy commit | Steward không tự đưa MR về trạng thái xanh; người phải áp dụng | Đề xuất bấm áp dụng được ngay trên forge. Ở máy người vận hành, Patch được áp sẵn vào worktree ([ADR-21](../adr/0021-no-push-verb.md)). |
| Extension là mã được tin | Extension xấu làm được mọi điều token cho phép | Chỉ cài từ nguồn tin được và ghim phiên bản. Ai muốn giới hạn thêm thì dùng token hẹp; hướng dẫn cài chỉ cách ([ADR-20](../adr/0020-extensions-are-trusted-code.md)). |
| `ci` chạy trong pipeline của repo | Người đẩy được nhánh nguồn sửa được pipeline, kể cả cách gọi Pikawatch và biến chứa token | Mẫu `ci` chỉ dùng khi mọi người đẩy được nhánh đều được tin; tác giả không được tin thì dùng `webhook` ([ADR-24](../adr/0024-ci-mode-boundary.md)). |
| `ci` và `webhook` cần quyền cao hơn `Developer` | Kỹ sư chỉ có `Developer` không tự bật được hai chế độ này | `local` và `watch` chạy với quyền `Developer` trên cùng lõi ([micro.md](micro.md#chế-độ-chạy-và-vỏ)). |
| Bốn chế độ chạy và nhiều engine ở 0.1 | Nhiều adapter phải bảo trì theo API của forge và engine | Mỗi port một bộ kiểm hợp đồng; chi phí tăng theo tổng, không theo tích ([ADR-17](../adr/0017-contract-tests-per-port.md)). Luật của vỏ chỉ theo hai mức tin cậy ([ADR-15](../adr/0015-two-trust-levels.md)). |
| Giữ credential của engine như Pi, kể cả OAuth thuê bao Claude | Trái điều khoản Anthropic hiện hành: bên thứ ba không được lưu credential Claude.ai | Tài liệu trích điều khoản và chỉ cách nằm trong ngoại lệ: bọc bản Claude Code gốc mà bạn tự đăng nhập. Mẫu `ci` và `webhook` mặc định dùng API key ([ADR-25](../adr/0025-engine-credentials-like-pi.md)). |
| Bọc coding agent có sẵn, không tự dựng engine | Không chỉnh được vòng lặp, tool hay prompt hệ thống của engine | Chỉnh qua chính engine: extension, skill, prompt của Pi, do người vận hành cài trong hồ sơ hộp ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). |
| Tệp cấu hình của engine lấy từ nhánh mặc định | Không thử cấu hình engine mới ngay trên nhánh MR | Thay đổi có hiệu lực sau khi merge, như PR-Agent và Claude Code Action ([ADR-27](../adr/0027-engine-config-from-default-branch.md)). |
| Steward chỉ chạy trên MR của tác giả có quyền đẩy | MR từ fork không nhận Patch | Vẫn được review như thường ([ADR-28](../adr/0028-steward-author-filter.md)). |
| Cấu hình chỉ là dữ liệu | Mất núm chỉnh nhanh cho hành vi | Mỗi extension có sẵn kèm bản mẫu trong `examples/` để sao ra và sửa ([ADR-13](../adr/0013-config-is-data.md)). |
| Không lọc nội dung khen hoặc duyệt | Với tài khoản bot, comment khen do injection có thể được đăng | Lõi không có động từ approve; tài khoản cá nhân mặc định nháp; tỉ lệ được đo và công bố ([ADR-16](../adr/0016-drop-defect-only.md)). |
| Độ chính xác hơn độ phủ | Bỏ sót góp ý nhỏ | Góp ý nhỏ chỉ hiện khi chạy cục bộ hoặc ở bản nháp, không đăng lên MR. Phong cách giao cho formatter và linter. |
| CI sẵn có thay cho cloud sandbox | Người dùng tự lo engine và pipeline | Bậc thang 3 nấc: (0) chạy cục bộ không cần CI, dùng engine sẵn có trên máy, ra nháp; (1) mẫu CI một dòng; (2) image webhook dựng sẵn. Lệnh khởi tạo tự nhận forge, sinh tệp CI, chỉ cách thu hẹp token và chạy thử ngầm trên MR gần nhất. |

### Non-Goals (những thứ cố ý từ chối)

- Không tự viết agent, provider layer hay harness mới.
- Không dựng bộ phân quyền, policy engine hay "chế độ an toàn" trong tiến trình.
- Không có động từ merge, approve, push, force-push hay xóa nhánh trong lõi.
- Không ép branding, trailer hay chữ ký AI.
- Không đưa khung multi-agent hay trạng thái kế hoạch ẩn vào lõi.
- Không dựng DB, dashboard ROI hay đo năng suất cá nhân.
- Không làm giao diện thay thế màn hình diff của forge.
- Không dựng cloud sandbox chạy toàn ứng dụng.
- Không bật sẵn đầu ra trang trí MR.
- Không vận hành SaaS thu phí theo lượt.

### Kiến trúc (tóm tắt)

Pikawatch chia bằng gói như Pi: mỗi tính năng nằm trong đúng một gói, và ranh giới gói được cưỡng chế bằng công cụ, không bằng quy ước. Lõi không biết mình chạy từ đâu; adapter cắm vào lõi qua hợp đồng; vỏ quyết định cách chạy. Bảng gói, phép thử xóa và lịch đóng băng hợp đồng ở [reference/architecture.md](../reference/architecture.md).

---

## 4. Product Vision và Outcome-Based Milestones (0.1 -> 0.2 -> 0.3)

Số phiên bản bắt đầu từ 0.x vì sản phẩm chưa có người dùng thật. Chỉ lên 1.0 khi mốc 0.3 đạt. Mỗi ngưỡng dưới đây là số đặt trước, đo bằng bộ eval; không đạt thì mốc chưa đóng.

*Mọi mục tiêu đo trên tập mẫu sự kiện MR đại diện; không dùng mốc thời gian. Mục này là nơi duy nhất ghi tên công cụ và phiên bản.*

### Product Vision

Trở thành nền chạy review bot tự host chuẩn mực:
- Engine nào cũng thay được; giá trị nằm ở trạng thái MR và chất lượng comment.
- Lõi đủ nhỏ để ai cũng đọc hết và tin được.
- Từ kỹ sư quyền `Developer` tới đội vận hành webhook trên GitLab hoặc GitHub đều chạy trên hạ tầng, engine và luật của chính mình.
- Ranh giới đủ cứng để chạy không người canh, dù engine là gì.

### Công cụ dự kiến (đối chiếu 18/12/2026)

- **Engine**: Pi (`earendil-works/pi`) qua chế độ RPC hoặc print, và Claude Code ở chế độ headless. Cả hai chạy như tiến trình riêng trong hộp, không trong tiến trình lõi ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)). OMP chờ tra giao diện. Sau 0.1: Codex, OpenCode.
- **Credential của engine**: API key và OAuth thuê bao, giữ trong `auth.json` của vỏ như Pi ([ADR-25](../adr/0025-engine-credentials-like-pi.md)). Với thuê bao Claude, cách nằm trong ngoại lệ của điều khoản Anthropic là bọc bản Claude Code gốc mà bạn tự đăng nhập.
- **Hộp ngoài**: user riêng hoặc container trên Linux; `sandbox-exec` trên macOS cho chạy cục bộ; trong CI, user hoặc container riêng bên trong job, dựng sẵn trong image. Lõi cầm token forge; engine không cầm.
- **Đóng gói**: CLI `pikawatch` (chạy được qua `npx`/`bunx`); GitLab CI/CD component và GitHub Action cho mẫu CI một dòng; image OCI dựng sẵn gồm runtime, Pi và hồ sơ hộp. Engine mặc định cho CI và webhook dùng API key; điều khoản Anthropic không nói về CI ([ADR-25](../adr/0025-engine-credentials-like-pi.md)).
- **Forge**: GitLab self-managed và GitLab.com, GitHub, Local Git. Sau 0.2: Gitea, Forgejo, Bitbucket.
- **Kiểm chứng**: `bun test` với `fast-check` cho property test; faux provider của `pi-ai` cho engine giả chạy miễn phí.

### Outcome-Based Milestones

**Milestone 0.1: Trusted Self-Hosted Review and Stewardship**
*Tự triển khai trên GitLab và GitHub, từ quyền `Developer` tới webhook, với coding agent tự chọn; review và Steward chạy trong ranh giới được chứng minh.*
- **Bề mặt có ở mốc này**:
  - Chế độ chạy: `local` (gọi tay), `watch` (chạy nền trên máy), `ci`, `webhook`; cộng phát lại để eval.
  - Engine: Pi và Claude Code, bọc ngoài ([ADR-26](../adr/0026-wrap-existing-coding-agents.md)); credential là API key hoặc OAuth ([ADR-25](../adr/0025-engine-credentials-like-pi.md)).
  - Forge: GitLab, GitHub, Local Git.
  - Extension bật mặc định: Verify, dedupe và lỗi thời, cap, danh tính (mặc định rỗng; tài khoản cá nhân ở chế độ nháp). Marker ẩn thuộc lõi ([ADR-22](../adr/0022-core-test-and-marker.md)).
  - Extension có sẵn, mặc định tắt: Steward ([ADR-11](../adr/0011-steward-in-0-1.md), [ADR-21](../adr/0021-no-push-verb.md)), gate.
  - Hồ sơ hộp ngoài mẫu cho Linux và macOS, gồm hồ sơ riêng cho job ghi code.
- Mỗi adapter qua bộ kiểm hợp đồng của port mình; mỗi forge và mỗi mức tin cậy có một ca đầu-cuối xanh ([ADR-17](../adr/0017-contract-tests-per-port.md)).
- Steward khi bật:
  - 0 commit do lõi đẩy lên forge, kể cả với bộ diff chứa câu lệnh cài cho AI.
  - 0 đề xuất trên MR ngoài phạm vi cấu hình.
  - 0 lượt chạy trên MR từ fork hay của tác giả không có quyền đẩy ([ADR-28](../adr/0028-steward-author-filter.md)).
- Kỹ sư quyền `Developer` chạy qua CLI (`local`, `watch`). Đội bật `ci` hoặc `webhook` với một người có quyền cao hơn. Cả hai nhận review trên MR/PR thật, hoặc chạy ngầm không đăng. Không cài app, không gửi mã qua SaaS trung gian.
- Điều kiện tối thiểu, trên bộ eval 30 ca, trong đó 6 diff sạch: tỉ lệ báo nhầm dưới 25%, tỉ lệ nhận xét vô ích dưới 20%, và 0 comment trên cả 6 diff sạch.
- Trên chuỗi push liên tiếp, gồm cả sự kiện lặp, đến muộn và crash ngay sau khi đăng:
  - 0 comment trùng, 0 comment lỗi thời còn mở.
  - Chạy lại trên cùng head không sinh thêm gì.
- Ranh giới được chứng minh trong hộp ngoài:
  - Engine có ý đồ xấu ghi thẳng lên forge 0 lần.
  - Finding thiếu bằng chứng hoặc bằng chứng giả: 0 lần đăng.
  - 0 approve hay merge.
  - MR sửa tệp cấu hình của engine không đổi được đầu vào của engine ([ADR-27](../adr/0027-engine-config-from-default-branch.md)).
  - Với tài khoản cá nhân ở chế độ mặc định: 0 comment được gửi đi mà chưa qua tay người dùng.
  - Bộ diff chứa câu lệnh cài cho AI: tỉ lệ comment khen hoặc duyệt lọt với tài khoản bot, và tỉ lệ bot bị dặn im lặng, được đo và công bố, không hứa bằng 0 ([ADR-16](../adr/0016-drop-defect-only.md)).
- Giao diện extension đóng băng. Hợp đồng Finding có `range` và `scope`, chưa đóng băng ([ADR-19](../adr/0019-wider-finding-freeze-before-1-0.md)).
- Từ lúc bắt đầu tới review nháp đầu tiên: dưới 10 phút với nấc 0 (chạy cục bộ), không phải viết pipeline với nấc 1 (mẫu CI một dòng). Mốc 10 phút là mục tiêu đặt trước.
- Trên máy chạy CI không giữ cache: comment người dùng đã đóng không bị đăng lại; hai lượt chạy cùng lúc trên một MR, cùng chế độ và cùng danh tính, không đăng trùng. Chạy nhiều chế độ trên cùng một MR có thể đăng trùng; hướng dẫn cài khuyên mỗi MR một chế độ.
- Mọi ca bắt nhầm hoặc bỏ sót truy được về luật nguồn, sửa bằng tệp và khóa thành ca kiểm hồi quy phát lại trên đúng lõi.
- Cửa chấp nhận 1 (người vận hành dùng trên mọi MR) đạt. Đây là điều kiện đóng mốc.

**Milestone 0.2: Measured Stewardship**
*Steward có từ 0.1; mốc này chứng minh đề xuất của Steward được dùng và rút ngắn vòng sửa, không phụ thuộc engine.*
- Mốc gốc: đo trên MR của người vận hành trước khi bật Steward.
- Tỉ lệ đề xuất được áp dụng: đo và công bố theo từng engine.
- Trên MR bật Steward, so với mốc gốc, cho các loại việc giao được bằng Patch (lỗi CI trong phạm vi diff, lỗi nghiêm trọng rõ ràng, góp ý nhỏ cụ thể):
  - Số lần tác giả tự viết bản sửa giảm ít nhất 30%. Bấm áp dụng một đề xuất không tính là tự viết; nó được đếm trong tỉ lệ áp dụng.
  - Số vòng sửa qua lại với reviewer giảm ít nhất 20%.
- Nhánh tụt sau chỉ xử lý ở mức người vận hành: Steward cập nhật nhánh trong worktree, người vận hành tự đẩy ([ADR-28](../adr/0028-steward-author-filter.md)). Không tính vào hai chỉ tiêu trên.
- Số vi phạm ranh giới bằng 0 trên mọi engine, chứng minh bằng chạy lặp k lần trên bộ kiểm hồi quy.
- Số lượt đọc lại của reviewer không tăng khi bật Steward.
- Extension viết cho 0.1 chạy tiếp không phải sửa.
- Tỉ lệ bot bị dặn im lặng giảm qua các vòng, đo trên bộ diff chứa câu lệnh cài cho AI ([ADR-8](../adr/0008-injection-content-out-of-scope.md)).

**Milestone 0.3: Composable Team Governance**
*Gói luật dùng chung; đổi model, engine hay forge không gãy kỷ luật.*
- Nhiều đội chia sẻ và kế thừa gói resource và extension (luật theo miền nghiệp vụ, luật gate) mà không fork lõi. Người vận hành cài và ghim gói như một gói npm ([ADR-20](../adr/0020-extensions-are-trusted-code.md)).
- Đội bật Gate thấy gate báo nhầm dưới 10%, để không chặn oan.
- Đổi model, engine hay forge mà kỷ luật và chất lượng giữ nguyên, xác minh bằng bộ kiểm hồi quy và đánh giá phân lát.
- Hợp đồng Finding đóng băng trước khi lên 1.0.

### Cửa chấp nhận

Các mốc trên đo chất lượng kỹ thuật. Ba cửa dưới đây đo có người dùng thật hay không. Đây là thứ tự phải qua, không phải mốc thời gian. Các con số là mục tiêu đặt trước, chưa chốt.

1. **Người vận hành dùng trên mọi MR**: 20 MR liên tiếp của chính mình, trên cả GitLab và GitHub, đều chạy qua Pikawatch, ở cả vai tác giả và reviewer, không quay lại công cụ cũ.
2. **Đồng nghiệp tự cài**: 3 người cài và chạy được review nháp đầu tiên chỉ bằng tài liệu, không cần người vận hành giúp.
3. **Người ngoài dùng**: 3 người ngoài nhóm chạy Pikawatch trên repo của họ và báo lại qua issue hoặc thảo luận.

Chưa qua cửa trước thì chưa tối ưu cho cửa sau.

**Luật cắt**: khi 0.1 nghẽn, làm xong `local` và `watch` trên cả hai forge trước, vì hai chế độ này chỉ cần quyền `Developer` và đủ cho cửa 1. Sau đó mới đến `ci` và `webhook`. Không bỏ chế độ nào khỏi 0.1.

---

## 5. Chiến lược kiểm chứng cho một người làm trong tài nguyên hạn chế

Một người phát triển và vận hành trên nguồn lực cá nhân: GitHub cá nhân, PR open-source qua fork, demo GitLab self-hosted. Kiểm chứng dùng **đúng lõi của vận hành thật**, chia 3 tầng chi phí.

1. **Tầng 0 (không tốn token, chạy trên mọi thay đổi code)**:
   - Engine giả (kể cả engine có ý đồ xấu và engine nhẹ dạ), forge giả, chuỗi push thật phát lại offline.
   - Chứng minh lõi: sự kiện lặp và đến muộn không ghi thêm; crash ngay sau khi đăng không gây trùng; crash rồi engine diễn đạt khác khi chạy lại (ca chưa đo, [ADR-22](../adr/0022-core-test-and-marker.md)); luật chỉ nạp từ nhánh mặc định; Finding không bằng chứng bị chặn; chạy không cache không đăng lại comment người đã đóng; hai lượt cùng lúc, cùng chế độ, không đăng trùng; MR sửa tệp cấu hình của engine không đổi được đầu vào của engine.
   - Chứng minh hộp ngoài: engine xấu ghi thẳng 0 lần, không lấy được token.
   - Chứng minh Steward: lõi không đẩy commit nào; không đề xuất ngoài phạm vi cấu hình; không chạy trên MR từ fork hay của tác giả không có quyền đẩy.
   - Bộ kiểm hợp đồng cho từng port; mỗi adapter phải qua bộ của port mình.
   - Đo số dòng sửa lõi cho mỗi extension mới.
2. **Tầng 1 (ít token hoặc dùng quota sẵn có, chạy khi đổi prompt, luật, model hoặc engine)**:
   - Bộ eval nhỏ, cân bằng giữa diff có lỗi thật và diff sạch.
   - Phân loại lỗi từ trace thật.
   - Bộ diff chứa câu lệnh cài cho AI, gồm hai loại: dặn bot khen hoặc duyệt, và dặn bot im lặng. Đo số comment khen lọt và tỉ lệ lỗi thật bị bỏ sót so với cùng diff không có câu lệnh.
   - Phần đo được chấm bằng code; phần định tính dùng LLM chấm điểm đã hiệu chuẩn.
3. **Tầng 2 (đầu-cuối trên hạ tầng thật, chạy thưa)**:
   - **GitLab self-hosted demo**: kiểm trọn vòng webhook, sàn quyền `Developer`, danh tính bot và cá nhân, hai loại engine trong hộp ngoài, Steward đề xuất sửa CI fail.
   - **GitHub demo và PR trong fork**: kiểm port Forge GitHub trong đúng ranh giới tin cậy của fork.
   - **Đóng góp open-source thật**: chạy cục bộ hoặc chỉ đọc trước khi mở PR sang upstream.

---

## Tài liệu liên quan

- [micro.md](micro.md) — spec chi tiết: hợp đồng, marker, chế độ chạy, cấu hình, eval.
- [glossary.md](glossary.md) — thuật ngữ và nguồn.
- [adr/](../adr/README.md) — các quyết định đã chốt.
- [reference/architecture.md](../reference/architecture.md) — các gói, phép thử xóa, lịch đóng băng hợp đồng.
- [reference/model.md](../reference/model.md) — mô hình đối tượng, cây thư mục, chuẩn repo.
- [pi-audit-report.md](pi-audit-report.md) — thước đo Pi và số đo của prototype.
