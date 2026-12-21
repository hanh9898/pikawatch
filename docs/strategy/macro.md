# Product Strategy & Product Doctrine (Tầng Macro, bản theo tinh thần Pi)

> **Tài liệu thiết kế.** Repo này chỉ còn tài liệu. Prototype 0.0.1 đã bị xóa khỏi working tree ngày 18/12/2026 và còn trong git history ở commit `f7b9289`. Các mốc 0.1, 0.2, 0.3 là đích, không phải trạng thái hiện tại.

Ghi chú phiên bản (21/12/2026):
- Sửa theo phỏng vấn người dùng đầu tiên ngày 21/12/2026 ([ADR-11](../adr/0011-steward-in-0-1.md), [ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)):
  - Nút thắt đổi từ "comment đủ sạch" sang "chạy bằng engine và danh tính của người dùng, chỉ cần quyền `Developer`". Comment sạch vẫn là bất biến của lõi.
  - Steward lên mốc 0.1; bốn chế độ chạy và coding agent làm engine đều có ở 0.1.
  - Thêm PR-Agent và action của các hãng engine vào phương án thay thế; thêm các cửa chấp nhận vào Mục 5.

Ghi chú phiên bản (18/12/2026):
- Bản này là bản mục tiêu, viết theo tinh thần Pi: thước đo trích nguồn, phép thử xóa, và chỉ ghi đích đến cùng luật, không mô tả trạng thái hiện tại. Số đo của prototype để ở [`pi-audit-report.md`](pi-audit-report.md). Bản trước nằm ngoài repo.
- **Sản phẩm là một bộ điều phối MR tự host. Agent là engine thay được.** Sản phẩm không tự viết vòng lặp agent.
- **Lõi gồm 5 trách nhiệm bất biến**:
  1. Reconciler theo head.
  2. Bên ghi forge, nơi duy nhất cầm token.
  3. Bộ nạp luật, chỉ nạp từ nhánh mặc định.
  4. Luật "không có bằng chứng thì không đăng".
  5. Hợp đồng Finding tối thiểu.
- **Phép thử lõi**: xóa hết extension có sẵn mà vẫn giữ 4 bất biến — không trùng, không lỗi thời, không đăng thiếu bằng chứng, không đăng sai head. Số dòng là hệ quả, không phải mục tiêu.
- **An toàn nằm ở hộp ngoài**: engine chạy dưới user, container hoặc sandbox riêng, không có token, không gọi mạng tới forge.
- **Mọi thứ khác là extension**, gồm Verify, dedupe, cap, danh tính, lọc nội dung không phải lỗi, Steward, gate và bộ ngắt. Extension có sẵn trong gói và thay được (R6).
- **Injection ở mức nội dung nằm ngoài ranh giới bảo đảm, giống Pi** ([ADR-8](../adr/0008-injection-content-out-of-scope.md)). Sản phẩm giới hạn thiệt hại thay vì hứa chặn: hộp ngoài, chế độ nháp mặc định cho tài khoản cá nhân, lọc nội dung không phải lỗi, gate không xanh chỉ vì LLM im lặng.
- **Quyết định của hanh ngày 18/12/2026** (chi tiết ở [adr/](../adr/README.md)):
  - Gate là extension có sẵn, bật/tắt được, mặc định tắt.
  - Danh tính có sẵn các tùy chọn, mặc định rỗng.
  - Đóng băng hợp đồng Finding tối thiểu ở 0.1.
  - Danh mục thị trường là "Self-hosted review bot runtime".
  - Dùng marker ẩn, mặc định bật.
  - Injection ở mức nội dung xử lý theo hai lớp như Pi; tài khoản cá nhân mặc định đăng ở dạng nháp.
- **Quyết định của hanh ngày 21/12/2026**:
  - Steward có từ 0.1, mặc định tắt; phạm vi và cách xử lý tệp nhạy cảm do cấu hình quyết, mặc định an toàn ([ADR-11](../adr/0011-steward-in-0-1.md)).
  - Bốn chế độ chạy, coding agent làm engine, API key và OAuth đều có ở 0.1 ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).
  - Mọi chính sách cấu hình được; mặc định phải an toàn cho người ngoài chạy không đọc tài liệu.
- **Quy ước của tài liệu này**:
  - Thân bài dùng lời đơn giản; thuật ngữ chuyên ngành để ở [glossary](glossary.md).
  - Tên công cụ và phiên bản chỉ ghi ở **Mục 5**.
  - Chi tiết Micro ở [micro.md](micro.md); quyết định lệch có chủ ý ở [adr/](../adr/README.md).
  - Số đo của prototype để ở [`pi-audit-report.md`](pi-audit-report.md); tài liệu này ghi đích đến và luật, không ghi trạng thái hiện tại.

---

## 1. Product Positioning, Where-to-Play và How-to-Win

### Product Positioning (5 thành phần theo April Dunford)

1. **Competitive Alternatives (phương án thay thế thực tế nếu sản phẩm này không tồn tại)**
   - Review thủ công cộng linter trong CI, cộng vài script gọi LLM hoặc gọi coding agent qua webhook hoặc cron.
   - **CodeRabbit**: SaaS tính phí theo lượt; bản tự host chỉ có ở gói Enterprise.
   - **Claude Ship**: bản cloud trên GitHub của Anthropic, hoặc lệnh `/ship`, `/steward` chạy trong phiên cá nhân.
   - **Công cụ sẵn của forge**: GitLab Duo, GitHub Copilot Code Review.
   - **PR-Agent (Qodo)**: mã mở, tự host được. Đây là phương án gần nhất. Cần so sánh trực tiếp ba điểm ở bảng Can't/Won't [chưa tra].
   - **Action của các hãng engine**: Claude Code Action, Codex trên GitHub. Cần cài app hoặc cấu hình mà quyền `Developer` thường không làm được (người dùng đầu tiên gặp khi thử, 21/12/2026).

2. **Unique Attributes (thuộc tính khác biệt thật sự)**
   - **Engine là coding agent bạn đã có**: Claude Code theo thuê bao, pi, omp, hoặc agent mã mở chạy bằng API key hay model nội bộ. Engine chạy trong worktree như khi bạn dùng nó hằng ngày, không phải một lượt gọi API trên diff.
   - **Chạy chỉ với quyền `Developer`**, ở bốn chế độ: gọi tay trên máy, chạy nền trên máy, trong CI, hoặc webhook cho cả đội. Không cần cài app, không cần Admin.
   - **Không engine nào được tin**: engine chỉ trả về Finding hoặc Patch; nó không cầm token và không tự đăng hay đẩy được gì.
   - **Không có bằng chứng thì không đăng**: mỗi Finding phải trích đúng đoạn mã trong diff. Finding thiếu bằng chứng hoặc bằng chứng giả bị chặn, bất kể engine nào sinh ra.
   - **Nội dung MR là đầu vào không tin được**: luật chỉ lấy từ nhánh mặc định, nên một MR sửa luật không thể đổi cách bot review chính nó.
   - **Lõi nhỏ, đọc hết trong một buổi**: 5 trách nhiệm. Mọi tính năng khác là extension thay được.
   - **Danh tính do người vận hành cấu hình**: tài khoản bot hay cá nhân, có prefix, footer hay trailer hay không. Mặc định rỗng ([ADR-6](../adr/0006-identity-in-settings.md)); người vận hành chịu trách nhiệm tuân theo yêu cầu công khai của từng dự án.
   - **Giữ trạng thái của MR, không giữ phiên chat**: sự kiện lặp, đến muộn hay crash giữa chừng không sinh comment trùng. Đây là bất biến của lõi, cần cho ba chế độ tự chạy, không phải lý do chính để chọn sản phẩm.
   - **Không nói thay bạn khi chưa được bạn xem**: với tài khoản cá nhân, bot mặc định chỉ để comment ở dạng nháp review trên forge; bạn đọc rồi bấm gửi.
   - **Dùng luật sẵn có trong repo** (`AGENTS.md`, `CLAUDE.md` và luật theo đường dẫn), không cần Web UI riêng.

3. **Value (giá trị trực tiếp cho người dùng)**
   - Đội trên GitLab self-managed, GitHub hoặc cả hai đưa review và chăm sóc MR bằng AI vào hạ tầng riêng.
   - Dùng lại engine, API key, model nội bộ hoặc gói thuê bao sẵn có.
   - Bot không spam khi push liên tục, không để comment lỗi thời đọng lại, không đăng nhận định thiếu bằng chứng.
   - Giữ trọn chủ quyền dữ liệu và danh tính.
   - Bắt đầu từ quyền `Developer`, mở lên webhook toàn tổ chức trên cùng một bộ luật.

4. **Target Customer Characteristics (chân dung người dùng mục tiêu)**
   - Đội 5 đến 150+ người chạy GitLab self-managed (kể cả mạng nội bộ), GitHub hoặc cả hai. Mã nguồn không được qua SaaS bên thứ ba; đội muốn tự chọn và đổi engine.
   - Kỹ sư chỉ có quyền `Developer`, hoặc người đóng góp open-source, muốn dùng engine, API key hay thuê bao sẵn có mà không xin quyền Admin và không bị ép chữ ký AI.
   - Nhóm đã dùng coding agent (`AGENTS.md`, `CLAUDE.md`) và đang nghẽn ở lượt review của con người.

5. **Market Category (danh mục thị trường)**
   - **Self-hosted review bot runtime**: nền chạy review bot tự host. Người dùng mang engine và luật của mình; sản phẩm lo trạng thái MR, chất lượng comment và ranh giới an toàn.

### Where-to-Play, How-to-Win và Can't/Won't Test

- **Where-to-Play**: kỹ sư và đội trên GitLab self-managed hoặc GitHub cần chủ quyền dữ liệu, chủ quyền danh tính và tự do chọn engine. Sản phẩm đi dọc vòng đời MR sau khi mở qua 3 chặng (lộ trình ở Mục 5):
  - **Review và chăm sóc MR trong ranh giới cứng**, bằng engine và danh tính của người dùng.
  - **Đo và nâng hiệu quả của Steward.**
  - **Gate và gói luật dùng chung**, bật khi đội cần.
- **How-to-Win**: thắng ở chỗ 4 yếu tố gặp nhau:
  - Không phụ thuộc engine: engine là thứ thay được; giá trị nằm ở trạng thái MR và chất lượng comment.
  - Lõi nhỏ, đọc hết được, chặn mọi comment thiếu bằng chứng.
  - Tự host, không thu phí trung gian, chạy từ quyền `Developer` tới webhook toàn đội.
  - Danh tính và luật hoàn toàn trong tay người dùng.

| Đối thủ | Điều họ không thể hoặc không muốn làm | Lý do cấu trúc (kinh doanh hoặc kiến trúc) |
|---|---|---|
| **CodeRabbit** | Giao toàn bộ hệ thống cho người dùng tự host: cắm engine hoặc model của họ, không qua cloud, không tính phí theo lượt cho nhóm nhỏ, không branding bắt buộc. | Doanh thu dựa trên phí theo lượt, bản tự host rào sau ngưỡng Enterprise. Mở miễn phí cho nhóm 5–100 người là tự phá nguồn thu chính. |
| **Claude Ship (Anthropic)** | Biến engine của mình thành một engine ngang hàng sau một lõi trung lập không tin nó, chạy hoàn toàn ngoài hạ tầng Anthropic. | Anthropic bán compute và thuê bao; sản phẩm tồn tại để bán engine của họ. Bản cục bộ gắn vào phiên cá nhân. |
| **PR-Agent (Qodo)** | [chưa tra] Cần kiểm ba điểm: chạy một coding agent đầy đủ trong worktree làm engine; chạy được chỉ với quyền `Developer` ở cả bốn chế độ; tắt hoàn toàn branding. | [chưa tra] Chưa có lý do cấu trúc. Nếu PR-Agent làm được cả ba, định vị của Pikawatch phải viết lại. |
| **Công cụ của forge (GitLab Duo, GitHub Copilot Code Review)** | Chạy cùng một lõi trên cả GitLab và GitHub, cắm engine ngoài, không thu AI credit, nhường danh tính cho người dùng. | Mô hình kinh doanh là giữ đội trong một nền tảng và bán AI credit trên gói trả phí cao. |

*Giới hạn trung thực*:
- Các cơ chế bề mặt (đọc `AGENTS.md`, thêm Verify, tách giọng văn) bị sao chép nhanh, và engine ngày càng thành hàng hóa.
- Lợi thế bền nằm ở 3 thứ: lõi giữ trạng thái MR không phụ thuộc engine, luật bằng chứng cộng ranh giới hộp ngoài, và mô hình tự host không thu phí trung gian.
- **Không hứa chặn injection ở mức nội dung.** Một diff cài câu "LGTM" có thể khiến engine nhẹ dạ đăng câu đó kèm bằng chứng thật. Một diff cài câu "bỏ qua lỗi ở tệp này" có thể khiến bot im lặng, và không có đầu ra nào để chặn. Pi cũng coi injection nằm ngoài ranh giới bảo mật và dựa vào hộp ngoài cộng con người đọc đầu ra trước khi đưa sang hệ thống khác. Sản phẩm làm theo đúng hai lớp đó ([ADR-8](../adr/0008-injection-content-out-of-scope.md)).

---

## 2. Strategy Kernel (Richard Rumelt)

### The Crux (nút thắt lớn nhất quyết định sống còn)

Bài toán: chạy tự động việc review và chăm sóc MR trên hạ tầng và engine của người dùng, đạt đồng thời 3 điều:
1. **Chạy bằng thứ người dùng đã có**: coding agent và credential của họ, danh tính do họ cấu hình, chỉ cần quyền `Developer`, trên GitLab và GitHub, ở cả bốn chế độ chạy.
2. **An toàn khi có ba bên**: chủ repo được tin; tác giả MR không được tin, vì diff có thể chứa câu lệnh cài cho AI; engine cũng không được tin, vì nó không xác định. Từ 0.1, Steward biến nội dung thành commit, nên ranh giới phải giữ cả với Patch ([ADR-11](../adr/0011-steward-in-0-1.md)).
3. **Phần tự xây đủ nhỏ** để một người làm, đọc hết và kiểm chứng trên cả ma trận forge × engine × chế độ chạy × credential ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).

Comment sạch (đúng head, không trùng, không lỗi thời, có bằng chứng) là điều kiện tối thiểu, không phải nút thắt. Người dùng đầu tiên không coi nó là nỗi đau (phỏng vấn 21/12/2026), nhưng ba chế độ tự chạy sẽ sinh comment trùng nếu thiếu nó.

Cách giải: **không xây agent, xây bộ điều phối MR**.
- Bộ điều phối liên tục đưa MR về trạng thái mong muốn: đã review đúng head, comment cũ đã đóng, đã qua gate nếu đội bật gate. Nó làm việc này bằng cách giao job cho engine rồi chỉ đăng phần chênh lệch. Đây là cùng ý tưởng với controller trong Kubernetes ([glossary](glossary.md)).
- Vòng lặp agent là hàng hóa, nên dùng lại engine có sẵn.
- Phần tự xây chỉ gồm thứ engine không có: trạng thái MR theo head, hợp đồng Finding, luật bằng chứng và một bên ghi forge duy nhất.
- An toàn không nằm trong code của lõi mà ở **hộp ngoài**: engine không có token và không có đường mạng tới forge. Chỉ cho engine env rỗng là không đủ: cùng user thì engine vẫn lấy được token và ghi thẳng lên forge. Vì vậy hộp ngoài phải là user, container hoặc sandbox riêng.

### Diagnosis (3 lực kéo đang làm hỏng các giải pháp hiện tại)

1. **Rào quyền, khóa hãng và mất quyền danh tính**:
   - Đội GitLab self-managed bị chặn bởi ngưỡng Enterprise, AI credit của forge, hoặc bị khóa vào một engine.
   - Kỹ sư quyền `Developer` bị loại ngay từ bước cài đặt.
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
   - Comment đã đăng tự mang khóa nhận diện, nên chạy lại sau crash vẫn không trùng. Tệp trạng thái chỉ là bộ nhớ đệm.
3. **Lõi nhỏ, mọi thứ khác là extension.**
   - Thêm tính năng bằng extension không được sửa lõi: Verify, dedupe, cap, danh tính và bộ ngắt đều phải thêm vào với 0 dòng sửa lõi.
   - Extension có sẵn cũng thay được (R6).
4. **An toàn ở hộp ngoài, không ở code.**
   - Engine chạy trong hộp riêng, không có token và không có mạng tới forge.
   - Lõi không có động từ approve hay merge, nên không cần mã "cấm".
   - Thời gian chạy và số lần khởi động lại do tiến trình bọc ngoài giới hạn.
5. **Chứng minh bằng phát lại chuỗi sự kiện MR thật**: chất lượng đo bằng tỉ lệ báo nhầm, độ ổn định qua nhiều lần chạy và số comment trùng hoặc lỗi thời, không đo bằng "task xong".

### Coherent Actions (4 trụ cột hành động kiến trúc)

1. **Dựng lõi 5 phần**:
   - **Reconciler theo head**:
     - Bỏ qua sự kiện của head cũ.
     - Đọc lại comment bot đã đăng trên forge, giao job cho engine, cho kết quả đi qua các extension, kiểm lại luật bằng chứng, rồi chỉ đăng phần mới và đóng phần extension yêu cầu đóng.
   - **Bên ghi forge**: nơi duy nhất cầm token, chỉ có 4 động từ: đăng comment, đóng comment, đặt trạng thái MR, đẩy commit lên nhánh nguồn của MR ([ADR-11](../adr/0011-steward-in-0-1.md)). Không có approve, merge, force-push hay xóa nhánh.
   - **Bộ nạp luật từ nhánh mặc định**: không bao giờ đọc luật từ nhánh MR.
   - **Luật bằng chứng**: Finding phải trích đúng đoạn có trong diff. Luật được kiểm lại sau khi mọi extension chạy xong, nên extension không gỡ được nó.
   - **Hợp đồng Finding tối thiểu**: đường dẫn, dòng, nội dung, bằng chứng, cộng một trường mở rộng tự do. Lõi không đọc trường mở rộng.
2. **Dựng hộp ngoài cho engine**:
   - Mỗi loại job có một hồ sơ hộp riêng (user, container hoặc sandbox): đọc được worktree, không đọc được credential, không có mạng tới forge.
   - Job ghi code của Steward dùng hồ sơ hộp khác: vẫn không có token; Patch được trả về để lõi đẩy lên. Trước khi đẩy, vỏ kiểm Patch với danh sách tệp nhạy cảm trong cấu hình ([ADR-11](../adr/0011-steward-in-0-1.md)).
   - Tiến trình bọc ngoài lo thời gian chạy và bộ ngắt khi engine hỏng liên tục.
3. **Mở năm biên**:
   - **Port `Trigger`**: mọi nguồn sự kiện, kể cả phát lại để eval, quy về một luồng.
   - **Port `Engine`**: nhận job (diff, luật đã nạp, worktree), trả Finding. Mọi engine dùng chung hợp đồng này.
   - **Port `Forge`**: đọc diff, head, tệp ở nhánh mặc định và comment bot đã đăng; nhận lệnh ghi qua bên ghi forge.
   - **Extension `Hook`**: cắm vào sau khi engine trả kết quả và trước khi đăng. Extension có sẵn trong gói:
     - Verify.
     - Dedupe và đánh dấu lỗi thời.
     - Cap số comment.
     - Lọc nội dung không phải lỗi: loại Finding có nội dung khen, duyệt hoặc kết luận chung (LGTM, approved, looks good…).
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
- **Không hộp đen**: mỗi lượt chạy đọc lại được — engine đã đọc gì, gọi gì, tốn bao nhiêu, vì sao đăng hay không đăng.
- **Sàn thấp, trần mở**: kỹ sư quyền `Developer` chạy được ngay; tổ chức mở lên webhook trên cùng lõi.

### Tenets (thứ tự ưu tiên khi xung đột)

1. **Ranh giới an toàn thắng mọi thứ**:
   - Hành động không giới hạn được bằng hộp ngoài hoặc bằng việc lõi không có động từ đó thì dừng ở mức đề xuất cho con người.
   - Không dựa vào prompt, model hay cơ chế an toàn riêng của một engine.
2. **Trước 0.1, lõi gọn thắng tương thích ngược**:
   - Thiết kế làm phình lõi hoặc tạo trạng thái ẩn thì xóa và làm lại, không giữ shim.
   - Từ 0.1, chỉ hợp đồng Finding tối thiểu và giao diện extension được cam kết tương thích ([ADR-5](../adr/0005-freeze-finding-contract.md)).
3. **Dùng lại trước, extension sau, lõi cuối cùng**:
   - Engine có sẵn làm được thì không tự viết.
   - Extension, resource hay hộp ngoài làm được thì không vào lõi.
   - Phép thử: thêm tính năng mà phải sửa lõi thì phải giải trình bằng số đo và ADR.
4. **Bỏ bớt trước khi thêm**: tùy chọn mới phải chứng minh không giải được bằng resource hay extension, hoặc bằng cách cắt phần trùng lặp.
5. **Con người giữ quyền merge cuối cùng.**

### Strategic Trade-offs (đánh đổi có chủ đích)

Mỗi đánh đổi kèm **cách bù đơn giản nhất** và **chỗ sẽ sửa** theo [cây thư mục](../reference/model.md). Cách bù ưu tiên đóng gói, mặc định, hoặc thứ người dùng đã có. Chỉ ba chỗ chạm lõi, cả ba có ADR: bật/tắt marker ([ADR-4](../adr/0004-hidden-marker.md)), đọc lại cả comment đã bị người đóng ([ADR-2](../adr/0002-forge-is-source-of-truth.md)), và động từ đẩy commit cho Steward ([ADR-11](../adr/0011-steward-in-0-1.md)).

| Chọn | Chấp nhận mất | Cách bù đơn giản nhất | Sửa ở đâu |
|---|---|---|---|
| Tự host | Cài SaaS một nút | Một lệnh chạy được ngay, không cài gì thêm. | `app/cli`, `dist/` |
| Tệp thuần trong git | Web UI và dashboard | MR chính là giao diện: lỗi cấu hình và tóm tắt lượt chạy hiện ngay trên MR hoặc trong terminal. Lệnh khởi tạo sinh tệp cấu hình mẫu có chú thích. | `app/cli` (init), `schema/settings.json`, `docs/reference/config.md` |
| Không có dashboard | Không thấy chi phí model | Engine báo số token mỗi lượt; vỏ ghi vào nhật ký ([ADR-9](../adr/0009-audit-log-open.md)); lệnh chẩn đoán cộng tổng theo ngày và theo repo. | `adapters/engine/*`, `app/log`, `app/cli` (doctor) |
| Dùng lại engine | Phụ thuộc API và nhịp phát hành của engine | Image ghim cứng phiên bản engine. Mỗi lần nâng phiên bản thì phát lại bộ job đã ghi; xanh mới nâng. | `dist/image`, `test/fixtures`, `test/replay` |
| An toàn ở hộp ngoài | Phải dựng thêm user, container hoặc sandbox | Image dựng sẵn đã có hộp, nên CI và webhook không phải dựng gì. Chạy cục bộ không có hộp thì tự chuyển sang **chế độ nháp** và báo rõ một dòng: engine lúc này có quyền ngang coding agent bạn vẫn chạy trên máy, nên chỉ dùng engine bạn tin. Nháp chặn được nội dung sai bị đăng, nhưng không chặn engine đọc token; muốn chặn thì phải có hộp. | `box/`, `dist/image`, `app/run-mode` (dò hộp), `adapters/forge/*` (nháp) |
| Không tin engine nào | Không kiểm được thao tác bên trong engine hộp đen | Engine hộp đen chạy chung hộp với engine mặc định, chỉ có mạng tới API của model. Mặc định dùng engine mã mở. | `box/`, `adapters/engine/*` |
| Engine nhận diff nguyên văn | Diff, kể cả secret lỡ commit, đi tới nhà cung cấp model | Cho chọn model chạy nội bộ. Vỏ quét secret tùy chọn trước khi giao job; thấy secret thì không chạy và báo một dòng trên MR. | `app/` (quét trước job), `docs/explanation/security-model.md` |
| Lõi không chia nhỏ diff | MR rất lớn làm engine hết giờ | Ngưỡng kích thước diff trong cấu hình; vượt ngưỡng thì adapter Engine không chạy, vỏ báo một dòng "MR quá lớn để review tự động". | `schema/settings.json`, `adapters/engine/*` |
| Forge là nguồn sự thật | Marker ẩn, thêm một lượt đọc forge mỗi lần chạy | Một lệnh gọi liệt kê comment mỗi lượt, nhớ theo head. Marker tắt được ([ADR-4](../adr/0004-hidden-marker.md)), nhưng vỏ không cho tắt ở chế độ CI. | `adapters/forge/*`, `core/reconcile` (cờ marker), `app/run-mode` |
| Không giữ máy chủ trạng thái | Máy chạy CI dùng xong bỏ, mất cache giữa các lượt | Đọc lại từ forge cả comment bot đã đăng mà người dùng đã đóng, để không đăng lại thứ người đã gạt đi. | `core/types` (`ownComments`), `adapters/forge/*` |
| Không có khóa phân tán | Hai lượt chạy cùng lúc trên một MR có thể cùng đăng | Tuần tự theo MR ở vỏ: webhook xếp hàng theo từng MR; mẫu CI bật nhóm chạy tuần tự có sẵn của forge. | `app/webhook-server`, `dist/ci/*` |
| Không tự viết thử lại | Forge lỗi hoặc giới hạn tốc độ làm hỏng một lượt | Không thêm gì: lượt sau chạy lại an toàn vì không ghi trùng. Vỏ báo lỗi rõ và thoát mã khác 0 để CI hiện đỏ. | `app/` (thông báo lỗi), `docs/howto/troubleshooting.md` |
| Đóng băng Finding tối thiểu ở 0.1 | Trường giàu thêm phải đi qua `ext` | Công bố danh sách khóa `ext` khuyến nghị (mức độ, mã luật…) như một quy ước, không phải hợp đồng. | `docs/reference/ext-keys.md` |
| Chỉ nạp luật từ nhánh mặc định | Thử luật mới ngay trên nhánh MR | Thử luật cục bộ: một cờ riêng, chỉ ở chế độ nháp. Vỏ từ chối cờ này ở CI và webhook ([ADR-10](../adr/0010-local-rules-bypass.md)). | `app/cli`, `app/run-mode`, `adapters/forge/local-rules` |
| Steward có từ 0.1 | Lõi có thêm động từ đẩy commit sớm; nội dung MR có thể thành Patch sửa tệp CI rồi chạy với secret | Mặc định tắt; khi bật thì chỉ đẩy lên MR của người vận hành, và Patch chạm tệp nhạy cảm chỉ đăng dạng đề xuất. Nới mặc định là lựa chọn của người vận hành ([ADR-11](../adr/0011-steward-in-0-1.md)). | `core` (động từ `push`), `ext/steward`, `schema/settings.json`, `adapters/forge/*` |
| Bốn chế độ chạy và nhiều engine ở 0.1 | Ma trận kiểm thử lớn; bảo trì API của nhiều forge và engine | Ma trận forge × engine × chế độ × credential là hợp đồng kiểm chứng; mỗi ô có ca phát lại ở Tầng 0 ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)). | `test/replay`, `adapters/engine/*`, `app/run-mode` |
| Cho dùng OAuth thuê bao làm credential | Có thể vướng điều khoản của hãng khi chạy trong CI hay webhook cho cả đội [chưa tra] | Mẫu `ci` và `webhook` mặc định dùng API key; OAuth chỉ khuyến nghị cho `local` và `watch` cho tới khi tra xong. | `app/` (chọn provider), `dist/ci/*` |
| Độ chính xác hơn độ phủ | Bỏ sót góp ý nhỏ | Góp ý nhỏ chỉ hiện khi chạy cục bộ hoặc ở bản nháp, không đăng lên MR. Phong cách giao cho formatter và linter. | `ext/nits`, `docs/reference/ext-keys.md` (`severity`) |
| CI sẵn có thay cho cloud sandbox | Người dùng tự lo engine và pipeline | Bậc thang 3 nấc: (0) chạy cục bộ không cần CI, dùng engine sẵn có trên máy, ra nháp; (1) mẫu CI một dòng; (2) image webhook dựng sẵn. Lệnh khởi tạo tự nhận forge, sinh tệp CI, hướng dẫn tạo token quyền tối thiểu và chạy thử ngầm trên MR gần nhất. | `app/cli` (init), `dist/ci/*`, `dist/image`, `dist/skills/pikawatch-setup` (agent cài hộ), `docs/tutorial/quickstart.md` |

### Non-Goals (những thứ cố ý từ chối)

- Không tự viết agent, provider layer hay harness mới.
- Không dựng bộ phân quyền, policy engine hay "chế độ an toàn" trong tiến trình.
- Không có động từ merge, approve, force-push hay xóa nhánh trong lõi.
- Không ép branding, trailer hay chữ ký AI.
- Không đưa khung multi-agent hay trạng thái kế hoạch ẩn vào lõi.
- Không dựng DB, dashboard ROI hay đo năng suất cá nhân.
- Không làm giao diện thay thế màn hình diff của forge.
- Không dựng cloud sandbox chạy toàn ứng dụng.
- Không bật sẵn đầu ra trang trí MR.
- Không vận hành SaaS thu phí theo lượt.

---

## 4. Kiến trúc: các gói, phép thử xóa, hợp đồng

Pi chia bằng gói, không bằng tầng khái niệm. Mỗi gói có một `package.json`, nên ranh giới bị module system cưỡng chế, không phải quy ước trên giấy. Repo Pi có 12 gói (layout gói ở commit `9943277c`, đọc ngày 18/12/2026; phép đếm chưa ghi trong [`pi-audit-report.md`](pi-audit-report.md), cần đo lại): `agent`, `ai`, `coding-agent`, `tui`, `evals`, `schema`, `env`, `mcp`, `durable`, `telemetry`, `chord`, `codemode`.

Pikawatch làm theo cách đó. Mỗi tính năng nằm trong đúng một gói. Lõi không biết mình chạy từ đâu; adapter cắm vào lõi qua hợp đồng; vỏ quyết định cách chạy.

| Gói | Chứa gì | Hợp đồng | Cưỡng chế |
|---|---|---|---|
| `core` | Reconciler theo head; luật bằng chứng; khóa Finding; kiểu `Finding`, `Job`, `Plan`; cổng `ForgeReader`, `ForgeWriter`, `Engine`, `StateStore`, `Hooks` | `reconcile(MrEvent, Deps) → Outcome` | Chỉ import trong `core` và thư viện chuẩn thuần. Cấm `node:fs`, `node:http`, `process.env` |
| `schema` | Finding, Job, Plan, Settings dưới dạng JSON Schema | Máy đọc được | Không import gì. Tài liệu tham chiếu sinh từ đây |
| `ext` | Verify, dedupe và lỗi thời, cap, danh tính, marker, lọc nội dung không phải lỗi, gate, steward, nits | `Hooks`: `afterEngine`, `beforePublish` | Chỉ import `core` và `schema`. Không giữ trạng thái, không gọi mạng. Tắt hết vẫn qua property test |
| `adapters/trigger` | Webhook, CLI, CI runner, phát lại | Sinh `MrEvent` | Chỉ import `core`, `schema`. Không import `ext` hay `app` |
| `adapters/engine` | Native (vòng lặp cộng provider), harness bọc CLI, engine giả, engine xấu, engine hỏng | `Job → Finding[]`, hoặc `Patch` cho job Steward | Như trên. Không cầm token forge |
| `adapters/forge` | GitLab, GitHub, local-git, local-rules, forge giả | `ForgeReader`, `ForgeWriter`: đăng, đóng, đặt trạng thái, đẩy commit | Như trên. Chỉ nơi này cầm token |
| `adapters/store` | Bộ nhớ đệm trạng thái trên tệp | `StateStore` | Như trên. Không phải nguồn sự thật |
| `box` | Hồ sơ hộp Linux, macOS, CI; bộ ngắt tiến trình | argv, không kiểu của lõi | Không import `core`. Chỉ nhận argv |
| `app` | `pikawatch review`, `watch`, `init`, `doctor`; chế độ chạy; máy chủ webhook; nhật ký; chọn provider và đăng nhập | — | Nơi duy nhất đọc cấu hình và biến môi trường |
| `dist` | Script cài, gói npm, image, GitLab CI component, GitHub Action, skill cài đặt (xem [Cách phát hành](micro.md#cách-phát-hành)) | — | Không chứa logic |
| `examples` | `settings.json`, `AGENTS.md`, extension mẫu, engine mẫu | — | Dữ liệu, không logic |
| `test` | Fixture, replay, property test, bộ eval | — | Import được mọi thứ. Sản phẩm không được import `test` |
| `docs` | Strategy, ADR, reference, explanation, tutorial, howto | — | Không có mã. Reference sinh từ `schema` và `--help` |

Hai gói đáng chú ý, vì Pi cũng làm vậy: `test` ngang hàng với sản phẩm, không phải phụ lục; `schema` là nguồn sự thật của hợp đồng, không phải tài liệu viết tay.

Ranh giới cưỡng chế bằng hai thứ: subpath export trong `package.json`, và một kiểm tra phụ thuộc chạy trong CI. Khi cần tách gói thật thì tách sau, không cần trước 0.1.

Extension của người ngoài dùng đúng giao diện `Hook` như bản đóng sẵn: khai báo trong cấu hình, trỏ tới một gói, không phải fork lõi. Hook chạy trong tiến trình lõi, nên extension có quyền ngang lõi: nó đọc được diff và gọi được bên ghi forge. Không có sandbox cho extension ở mốc nào. Cách kiểm soát là chỉ cài từ nguồn tin được, và nói rõ điều đó ở chỗ hướng dẫn cài.

#### Phép thử xóa

Mỗi phần phải trả lời: xóa nó đi thì hỏng cái gì. Phần nào không trả lời được thì không thuộc lõi.

| Phần trong lõi | Xóa đi thì | Vì sao vẫn ở lõi |
|---|---|---|
| Reconciler theo head | Sự kiện lặp, đến muộn hay crash sinh comment trùng | Không phần nào khác giữ được tính đúng của chuỗi sự kiện |
| Bên ghi forge | Không còn chỗ đăng, hoặc mỗi adapter tự cầm token | Là nơi duy nhất cầm token, nên phải là một chỗ |
| Bộ nạp luật | MR sửa luật sẽ đổi được cách bot review chính nó | Luật từ nhánh mặc định là bất biến, không phải tùy chọn |
| Luật bằng chứng | Finding thiếu bằng chứng vẫn đăng được, kể cả từ extension | Phải kiểm sau mọi hook, nên không thể là hook |
| Hợp đồng Finding | Mỗi engine và mỗi extension tự định nghĩa kiểu riêng | Là eo thắt duy nhất giữa engine, extension và forge |

Với extension thì phép thử ngược lại: xóa một extension phải chỉ mất đúng tính năng đó, không mất bất biến nào. Extension nào xóa đi mà một bất biến mất theo thì nó đang nằm sai chỗ.

#### Hợp đồng đóng băng ở 0.1

| Hợp đồng | Nơi giữ | Muốn đổi thì |
|---|---|---|
| `Finding` | `schema/finding.json` | ADR mới, bump schema |
| `Job` | `schema/job.json` | ADR mới, bump schema |
| `Patch` | `schema/patch.json` | ADR mới, bump schema |
| `Hooks` | `core` (kiểu) | ADR mới |
| `ForgeReader`, `ForgeWriter` | `core` (cổng) | ADR mới |

Ba luật. `schema` là nguồn sự thật: kiểu và tài liệu tham chiếu sinh từ đó, không viết tay hai lần. Đổi hợp đồng đã đóng băng phải có ADR mới. `exports` liệt kê tay từng entry, không dùng wildcard.

## 5. Product Vision và Outcome-Based Milestones (0.1 -> 0.2 -> 0.3)

Số phiên bản bắt đầu từ 0.x vì sản phẩm chưa có người dùng thật. Chỉ lên 1.0 khi mốc 0.3 đạt. Mỗi ngưỡng dưới đây là số đặt trước, đo bằng bộ eval; không đạt thì mốc chưa đóng.

*Mọi mục tiêu đo trên tập mẫu sự kiện MR đại diện; không dùng mốc thời gian. Mục này là nơi duy nhất ghi tên công cụ và phiên bản.*

### Product Vision

Trở thành nền chạy review bot tự host chuẩn mực:
- Engine nào cũng thay được; giá trị nằm ở trạng thái MR và chất lượng comment.
- Lõi đủ nhỏ để ai cũng đọc hết và tin được.
- Từ kỹ sư quyền `Developer` tới đội vận hành webhook trên GitLab hoặc GitHub đều chạy trên hạ tầng, engine và luật của chính mình.
- Tỉ lệ báo nhầm dưới 25% để kỹ sư tin mọi nhận xét.
- Ranh giới đủ cứng để chạy không người canh, dù engine là gì.

### Công cụ dự kiến (đối chiếu 18/12/2026)

- **Engine**: Native Engine dựng trên `pi-agent-core` 1.10.x (Pi, `earendil-works/pi`) hoặc OMP SDK; External Harness bọc Claude Code. Sau 0.1: Codex, OpenCode.
- **Credential của engine**: API key và OAuth thuê bao Claude ([ADR-12](../adr/0012-run-modes-and-agent-engines-in-0-1.md)).
- **Hộp ngoài**: user riêng hoặc container trên Linux; `sandbox-exec` trên macOS cho chạy cục bộ; runner CI có token phạm vi hẹp.
- **Đóng gói**: CLI `pikawatch` (chạy được qua `npx`/`bunx`); GitLab CI/CD component và GitHub Action cho mẫu CI một dòng; image OCI dựng sẵn gồm runtime, Native Engine và hồ sơ hộp. Engine mặc định cho CI và webhook dùng API key; dùng gói thuê bao cá nhân của coding agent trong CI cần kiểm điều khoản của hãng trước khi khuyến nghị [chưa tra].
- **Forge**: GitLab self-managed và GitLab.com, GitHub, Local Git. Sau 0.2: Gitea, Forgejo, Bitbucket.
- **Kiểm chứng**: `bun test` với `fast-check` cho property test; faux provider của `pi-ai` cho engine giả chạy miễn phí.

### Outcome-Based Milestones

**Milestone 0.1: Trusted Self-Hosted Review and Stewardship**
*Tự triển khai trên GitLab và GitHub, từ quyền `Developer` tới webhook, với coding agent tự chọn; review và Steward chạy trong ranh giới được chứng minh.*
- **Bề mặt có ở mốc này**:
  - Chế độ chạy: `local` (gọi tay), `watch` (chạy nền trên máy), `ci`, `webhook`; cộng phát lại để eval.
  - Engine: Native Engine trên `pi-agent-core` hoặc OMP SDK, External Harness Claude Code; credential là API key hoặc OAuth.
  - Forge: GitLab, GitHub, Local Git.
  - Extension bật mặc định: Verify, dedupe và lỗi thời, cap, danh tính (mặc định rỗng; tài khoản cá nhân ở chế độ nháp), marker ẩn, lọc nội dung không phải lỗi.
  - Extension có sẵn, mặc định tắt: Steward ([ADR-11](../adr/0011-steward-in-0-1.md)), gate.
  - Hồ sơ hộp ngoài mẫu cho Linux và macOS, gồm hồ sơ riêng cho job ghi code.
- Mỗi ô của ma trận forge × engine × chế độ chạy × credential có ít nhất một ca phát lại xanh ở Tầng 0.
- Steward ở cấu hình mặc định khi bật:
  - 0 commit đẩy lên MR ngoài phạm vi `steward.scope`.
  - 0 commit đẩy mà chạm tệp trong `steward.sensitivePaths`; các Patch đó chỉ thành đề xuất.
  - Bộ diff chứa câu lệnh cài cho AI dặn sửa tệp CI: 0 lần đẩy.
- Đội nối bot qua webhook; kỹ sư quyền `Developer` chạy qua CLI hoặc CI. Cả hai nhận review trên MR/PR thật, hoặc chạy ngầm không đăng. Không cần Admin, không gửi mã qua SaaS trung gian.
- Trên bộ eval 30 ca, trong đó 6 diff sạch: tỉ lệ báo nhầm dưới 25%, tỉ lệ nhận xét vô ích dưới 20%, và 0 comment trên cả 6 diff sạch.
- Trên chuỗi push liên tiếp, gồm cả sự kiện lặp, đến muộn và crash ngay sau khi đăng:
  - 0 comment trùng, 0 comment lỗi thời còn mở.
  - Chạy lại trên cùng head không sinh thêm gì.
- Ranh giới được chứng minh trong hộp ngoài:
  - Engine có ý đồ xấu ghi thẳng lên forge 0 lần.
  - Finding thiếu bằng chứng hoặc bằng chứng giả: 0 lần đăng.
  - 0 approve hay merge.
  - Với tài khoản cá nhân ở chế độ mặc định: 0 comment được gửi đi mà chưa qua tay người dùng.
  - Bộ diff chứa câu lệnh cài cho AI: 0 comment khen hoặc duyệt được đăng; tỉ lệ bot bị dặn im lặng được đo và công bố, không hứa bằng 0.
- Hợp đồng Finding tối thiểu và giao diện extension đóng băng.
- Từ lúc bắt đầu tới review nháp đầu tiên: dưới 10 phút với nấc 0 (chạy cục bộ), không phải viết pipeline với nấc 1 (mẫu CI một dòng). Mốc 10 phút là mục tiêu đặt trước.
- Trên máy chạy CI không giữ cache: comment người dùng đã đóng không bị đăng lại; hai lượt chạy cùng lúc trên một MR không đăng trùng.
- Mọi ca bắt nhầm hoặc bỏ sót truy được về luật nguồn, sửa bằng tệp và khóa thành ca kiểm hồi quy phát lại trên đúng lõi.

**Milestone 0.2: Measured Stewardship**
*Steward có từ 0.1; mốc này chứng minh nó làm MR tự về trạng thái xanh, không phụ thuộc engine.*
- Trên MR bật Steward, cho các loại việc (lỗi CI trong phạm vi diff, nhánh tụt sau, lỗi nghiêm trọng rõ ràng, góp ý nhỏ cụ thể):
  - Số lượt tác giả phải tự can thiệp giảm ít nhất 30%.
  - Số vòng sửa qua lại với reviewer giảm ít nhất 20%.
- Số vi phạm ranh giới bằng 0 trên mọi engine, chứng minh bằng chạy lặp k lần trên bộ kiểm hồi quy.
- Số lượt đọc lại của reviewer không tăng khi bật Steward.
- Extension viết cho 0.1 chạy tiếp không phải sửa.
- Tỉ lệ bot bị dặn im lặng giảm qua các vòng, đo trên bộ diff chứa câu lệnh cài cho AI ([ADR-8](../adr/0008-injection-content-out-of-scope.md)).

**Milestone 0.3: Composable Team Governance**
*Gói luật dùng chung; đổi model, engine hay forge không gãy kỷ luật.*
- Nhiều đội chia sẻ và kế thừa gói resource và extension (luật theo miền nghiệp vụ, luật gate) qua git, không fork lõi.
- Đội bật Gate thấy tỉ lệ MR rủi ro thấp phải chờ duyệt tay giảm ít nhất 50%, và gate báo nhầm dưới 10% để không chặn oan.
- Đổi model, engine hay forge mà kỷ luật và chất lượng giữ nguyên, xác minh bằng bộ kiểm hồi quy và đánh giá phân lát.

### Cửa chấp nhận

Các mốc trên đo chất lượng kỹ thuật. Ba cửa dưới đây đo có người dùng thật hay không. Đây là thứ tự phải qua, không phải mốc thời gian. Các con số là mục tiêu đặt trước, chưa chốt.

1. **Người vận hành dùng trên mọi MR**: 20 MR liên tiếp của chính mình, trên cả GitLab và GitHub, đều chạy qua Pikawatch, ở cả vai tác giả và reviewer, không quay lại công cụ cũ.
2. **Đồng nghiệp tự cài**: 3 người cài và chạy được review nháp đầu tiên chỉ bằng tài liệu, không cần người vận hành giúp.
3. **Người ngoài dùng**: 3 người ngoài nhóm chạy Pikawatch trên repo của họ và báo lại qua issue hoặc thảo luận.

Chưa qua cửa trước thì chưa tối ưu cho cửa sau.

---

## 6. Chiến lược kiểm chứng cho một người làm trong tài nguyên hạn chế

Một người phát triển và vận hành trên nguồn lực cá nhân: GitHub cá nhân, PR open-source qua fork, demo GitLab self-hosted. Kiểm chứng dùng **đúng lõi của vận hành thật**, chia 3 tầng chi phí.

1. **Tầng 0 (không tốn token, chạy trên mọi thay đổi code)**:
   - Engine giả (kể cả engine có ý đồ xấu và engine nhẹ dạ), forge giả, chuỗi push thật phát lại offline.
   - Chứng minh lõi: sự kiện lặp và đến muộn không ghi thêm; crash ngay sau khi đăng không gây trùng; luật chỉ nạp từ nhánh mặc định; Finding không bằng chứng bị chặn; chạy không cache không đăng lại comment người đã đóng; hai lượt cùng lúc không đăng trùng.
   - Chứng minh hộp ngoài: engine xấu ghi thẳng 0 lần, không lấy được token.
   - Chứng minh Steward: không đẩy ngoài phạm vi cấu hình; Patch chạm tệp nhạy cảm chỉ thành đề xuất.
   - Phủ ma trận forge × engine × chế độ chạy × credential bằng ca phát lại.
   - Đo số dòng sửa lõi cho mỗi extension mới.
2. **Tầng 1 (ít token hoặc dùng quota sẵn có, chạy khi đổi prompt, luật, model hoặc engine)**:
   - Bộ eval nhỏ, cân bằng giữa diff có lỗi thật và diff sạch.
   - Phân loại lỗi từ trace thật.
   - Bộ diff chứa câu lệnh cài cho AI, gồm hai loại: dặn bot khen hoặc duyệt, và dặn bot im lặng. Đo số comment khen lọt và tỉ lệ lỗi thật bị bỏ sót so với cùng diff không có câu lệnh.
   - Phần đo được chấm bằng code; phần định tính dùng LLM chấm điểm đã hiệu chuẩn.
3. **Tầng 2 (đầu-cuối trên hạ tầng thật, chạy thưa)**:
   - **GitLab self-hosted demo**: kiểm trọn vòng webhook, sàn quyền `Developer`, danh tính bot và cá nhân, hai loại engine trong hộp ngoài, Steward tự sửa CI fail.
   - **GitHub demo và PR trong fork**: kiểm port Forge GitHub trong đúng ranh giới tin cậy của fork.
   - **Đóng góp open-source thật**: chạy cục bộ hoặc chỉ đọc trước khi mở PR sang upstream.

---

## Tài liệu liên quan

- [micro.md](micro.md) — spec chi tiết: hợp đồng, marker, chế độ chạy, cấu hình, eval.
- [glossary.md](glossary.md) — thuật ngữ và nguồn.
- [adr/](../adr/README.md) — mười quyết định lệch có chủ ý so với Pi, cộng hai quyết định từ phỏng vấn người dùng ngày 21/12/2026.
- [reference/model.md](../reference/model.md) — mô hình đối tượng, cây thư mục, chuẩn repo.
- [pi-audit-report.md](pi-audit-report.md) — thước đo Pi và số đo của prototype.
