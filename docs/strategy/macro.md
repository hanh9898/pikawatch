# Product Strategy & Product Doctrine (Tầng Macro, bản theo tinh thần Pi)

Ghi chú phiên bản (18/12/2026):
- Bản này viết lại sau đợt rà theo tinh thần Pi, có thước đo trích nguồn, phép thử xóa và prototype đo được. Báo cáo: [`pi-audit-report.md`](pi-audit-report.md). Bản trước nằm ngoài repo.
- **Sản phẩm là một bộ điều phối MR tự host. Agent là engine thay được.** Sản phẩm không tự viết vòng lặp agent.
- **Lõi gồm 5 thứ, khoảng 170 dòng** (prototype đo được 169 dòng code):
  1. Reconciler theo head.
  2. Bên ghi forge, nơi duy nhất cầm token.
  3. Bộ nạp luật, chỉ nạp từ nhánh mặc định.
  4. Luật "không có bằng chứng thì không đăng".
  5. Hợp đồng Finding tối thiểu.
- **An toàn nằm ở hộp ngoài**: engine chạy dưới user, container hoặc sandbox riêng, không có token, không gọi mạng tới forge.
- **Mọi thứ khác là extension**, gồm Verify, dedupe, cap, lọc nội dung không phải lỗi, danh tính, gate và bộ ngắt. Extension có sẵn trong gói và thay được.
- **Injection ở mức nội dung nằm ngoài ranh giới bảo đảm, giống Pi** (ADR-8). Sản phẩm giới hạn thiệt hại thay vì hứa chặn: hộp ngoài, chế độ nháp mặc định cho tài khoản cá nhân, lọc nội dung không phải lỗi, gate không xanh chỉ vì LLM im lặng.
- **Quyết định của hanh ngày 18/12/2026** (chi tiết ở các ADR trong Phụ lục C):
  - Gate là extension có sẵn, bật/tắt được, mặc định tắt.
  - Danh tính có sẵn các tùy chọn, mặc định rỗng.
  - Đóng băng hợp đồng Finding tối thiểu ở 1.0.
  - Danh mục thị trường là "Self-hosted review bot runtime".
  - Dùng marker ẩn, mặc định bật.
  - Injection ở mức nội dung xử lý theo hai lớp như Pi; tài khoản cá nhân mặc định đăng ở dạng nháp.
- **Quy ước của tài liệu này**:
  - Thân bài dùng lời đơn giản; thuật ngữ chuyên ngành để ở **Phụ lục B**.
  - Tên công cụ và phiên bản chỉ ghi ở **Mục 4**.
  - Chi tiết Micro ở **Phụ lục A**; quyết định lệch có chủ ý ở **Phụ lục C**.

---

## 1. Product Positioning, Where-to-Play và How-to-Win

### Product Positioning (5 thành phần theo April Dunford)

1. **Competitive Alternatives (phương án thay thế thực tế nếu sản phẩm này không tồn tại)**
   - Review thủ công cộng linter trong CI, cộng vài script gọi LLM hoặc gọi coding agent qua webhook hoặc cron.
   - **CodeRabbit**: SaaS tính phí theo lượt; bản tự host chỉ có ở gói Enterprise.
   - **Claude Ship**: bản cloud trên GitHub của Anthropic, hoặc lệnh `/ship`, `/steward` chạy trong phiên cá nhân.
   - **Công cụ sẵn của forge**: GitLab Duo, GitHub Copilot Code Review.

2. **Unique Attributes (thuộc tính khác biệt thật sự)**
   - **Giữ trạng thái của MR, không giữ phiên chat**:
     - Mỗi lần push, hệ thống đối chiếu lại với những gì đã đăng: giữ, đóng hoặc bỏ qua.
     - Sự kiện lặp, đến muộn hay crash giữa chừng đều không sinh comment trùng (đã đo: trùng 56→0, lỗi thời 22→0, crash 9→0).
   - **Engine nào cũng cắm được, và không engine nào được tin**: agent mã mở chạy bằng API key hoặc model nội bộ, hoặc coding agent người dùng đã trả thuê bao. Engine chỉ trả về Finding; nó không cầm token và không tự đăng được gì.
   - **Không có bằng chứng thì không đăng**: mỗi Finding phải trích đúng đoạn mã trong diff. Finding thiếu bằng chứng hoặc bằng chứng giả bị chặn, bất kể engine nào sinh ra (đã đo: 0 lọt).
   - **Nội dung MR là đầu vào không tin được**: luật chỉ lấy từ nhánh mặc định, nên một MR sửa luật không thể đổi cách bot review chính nó.
   - **Lõi nhỏ, đọc hết trong một buổi**: khoảng 170 dòng. Mọi tính năng khác là extension thay được.
   - **Danh tính do người dùng quyết**: tài khoản bot hay cá nhân, có prefix, footer hay trailer hay không. Mặc định không để lại dấu vết hiển thị nào.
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

- **Where-to-Play**: kỹ sư và đội trên GitLab self-managed hoặc GitHub cần chủ quyền dữ liệu, chủ quyền danh tính và tự do chọn engine. Sản phẩm đi dọc vòng đời MR sau khi mở qua 3 chặng (lộ trình ở Mục 4):
  - **Review ít nhiễu, có bằng chứng.**
  - **Chăm sóc MR trong ranh giới cứng.**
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
| **Công cụ của forge (GitLab Duo, GitHub Copilot Code Review)** | Chạy cùng một lõi trên cả GitLab và GitHub, cắm engine ngoài, không thu AI credit, nhường danh tính cho người dùng. | Mô hình kinh doanh là giữ đội trong một nền tảng và bán AI credit trên gói trả phí cao. |

*Giới hạn trung thực*:
- Các cơ chế bề mặt (đọc `AGENTS.md`, thêm Verify, tách giọng văn) bị sao chép nhanh, và engine ngày càng thành hàng hóa.
- Lợi thế bền nằm ở 3 thứ: lõi giữ trạng thái MR không phụ thuộc engine, luật bằng chứng cộng ranh giới hộp ngoài đã đo được, và mô hình tự host không thu phí trung gian.
- **Không hứa chặn injection ở mức nội dung.** Một diff cài câu "LGTM" có thể khiến engine nhẹ dạ đăng câu đó kèm bằng chứng thật (prototype: 2 comment lọt, 0 approve). Một diff cài câu "bỏ qua lỗi ở tệp này" có thể khiến bot im lặng, và không có đầu ra nào để chặn. Pi cũng coi injection nằm ngoài ranh giới bảo mật và dựa vào hộp ngoài cộng con người đọc đầu ra trước khi đưa sang hệ thống khác. Sản phẩm làm theo đúng hai lớp đó (ADR-8).

---

## 2. Strategy Kernel (Richard Rumelt)

### The Crux (nút thắt lớn nhất quyết định sống còn)

Bài toán: chạy tự động việc review và chăm sóc MR trên hạ tầng và engine của người dùng, đạt đồng thời 3 điều:
1. **Comment đủ sạch** để kỹ sư giữ bot bật: đúng head, không trùng, không lỗi thời, có bằng chứng.
2. **An toàn khi có ba bên**: chủ repo được tin; tác giả MR không được tin, vì diff có thể chứa câu lệnh cài cho AI; engine cũng không được tin, vì nó không xác định.
3. **Phần tự xây đủ nhỏ** để một người làm, đọc hết và kiểm chứng.

Cách giải: **không xây agent, xây bộ điều phối MR**.
- Bộ điều phối liên tục đưa MR về trạng thái mong muốn: đã review đúng head, comment cũ đã đóng, đã qua gate nếu đội bật gate. Nó làm việc này bằng cách giao job cho engine rồi chỉ đăng phần chênh lệch. Đây là cùng ý tưởng với controller trong Kubernetes (Phụ lục B).
- Vòng lặp agent là hàng hóa, nên dùng lại engine có sẵn.
- Phần tự xây chỉ gồm thứ engine không có: trạng thái MR theo head, hợp đồng Finding, luật bằng chứng và một bên ghi forge duy nhất.
- An toàn không nằm trong code của lõi mà ở **hộp ngoài**: engine không có token và không có đường mạng tới forge. Prototype cho thấy chỉ cho engine env rỗng là không đủ, vì cùng user thì engine vẫn lấy được token và ghi thẳng 4 lần. Trong sandbox, con số này về 0.

### Diagnosis (3 lực kéo đang làm hỏng các giải pháp hiện tại)

1. **Rào quyền, khóa hãng và mất quyền danh tính**:
   - Đội GitLab self-managed bị chặn bởi ngưỡng Enterprise, AI credit của forge, hoặc bị khóa vào một engine.
   - Kỹ sư quyền `Developer` bị loại ngay từ bước cài đặt.
   - Nhiều công cụ áp sẵn chữ ký AI lên commit và PR.
2. **Bot bị tắt vì nhiễu**: báo nhầm, thiếu ngữ cảnh ngoài diff, lệch chuẩn repo. Tỉ lệ báo nhầm cao thì đội tắt bot.
3. **Coi review bot như một phiên chat với agent**. Cách tự script "gọi agent trên diff rồi đăng kết quả" kéo theo 3 sai lầm:
   - **Lấy phiên làm trạng thái thay vì lấy MR**: mỗi push là một phiên mới, nên comment trùng và lỗi thời đọng lại. Prototype đo được: chỉ lõi, không extension thì 56 trùng và 22 lỗi thời trên 10 lần push.
   - **Tin đầu vào như tin người dùng**: agent coi đầu vào là lời người dùng, trong khi diff do tác giả MR viết.
   - **Đặt an toàn trong engine hoặc trong tiến trình**: dựa vào prompt cấm, hook riêng của một hãng hay env rỗng. Cách này hở ngay khi đổi engine, hoặc khi engine chạy cùng user với nơi cầm token.

### Guiding Policy (chính sách dẫn đường)

1. **Không tự viết agent.** Vòng lặp agent, provider, nén ngữ cảnh và tool thuộc về engine.
2. **MR là đơn vị trạng thái; forge là nguồn sự thật.**
   - Mỗi sự kiện quy về câu hỏi "ở head này đã đăng gì, còn thiếu gì".
   - Comment đã đăng tự mang khóa nhận diện, nên chạy lại sau crash vẫn không trùng. Tệp trạng thái chỉ là bộ nhớ đệm.
3. **Lõi nhỏ, mọi thứ khác là extension.**
   - Thêm tính năng bằng extension không được sửa lõi. Đã đo: Verify, dedupe, cap, danh tính và bộ ngắt đều thêm vào với 0 dòng sửa lõi.
   - Extension có sẵn cũng thay được.
4. **An toàn ở hộp ngoài, không ở code.**
   - Engine chạy trong hộp riêng, không có token và không có mạng tới forge.
   - Lõi không có động từ approve hay merge, nên không cần mã "cấm".
   - Thời gian chạy và số lần khởi động lại do tiến trình bọc ngoài giới hạn.
5. **Chứng minh bằng phát lại chuỗi sự kiện MR thật**: chất lượng đo bằng tỉ lệ báo nhầm, độ ổn định qua nhiều lần chạy và số comment trùng hoặc lỗi thời, không đo bằng "task xong".

### Coherent Actions (4 trụ cột hành động kiến trúc)

1. **Dựng lõi 5 phần, khoảng 170 dòng**:
   - **Reconciler theo head**:
     - Bỏ qua sự kiện của head cũ.
     - Đọc lại comment bot đã đăng trên forge, giao job cho engine, cho kết quả đi qua các extension, kiểm lại luật bằng chứng, rồi chỉ đăng phần mới và đóng phần extension yêu cầu đóng.
   - **Bên ghi forge**: nơi duy nhất cầm token, chỉ có 3 động từ: đăng comment, đóng comment, đặt trạng thái MR. Không có approve, merge, force-push hay xóa nhánh.
   - **Bộ nạp luật từ nhánh mặc định**: không bao giờ đọc luật từ nhánh MR.
   - **Luật bằng chứng**: Finding phải trích đúng đoạn có trong diff. Luật được kiểm lại sau khi mọi extension chạy xong, nên extension không gỡ được nó.
   - **Hợp đồng Finding tối thiểu**: đường dẫn, dòng, nội dung, bằng chứng, cộng một trường mở rộng tự do. Lõi không đọc trường mở rộng.
2. **Dựng hộp ngoài cho engine**:
   - Mỗi loại job có một hồ sơ hộp riêng (user, container hoặc sandbox): đọc được worktree, không đọc được credential, không có mạng tới forge.
   - Job ghi code ở mốc Steward dùng hồ sơ hộp khác: vẫn không có token; Patch được trả về để lõi đẩy lên.
   - Tiến trình bọc ngoài lo thời gian chạy và bộ ngắt khi engine hỏng liên tục (đã đo: số lần khởi động lại giảm từ 10 xuống 3).
3. **Mở năm biên**:
   - **Port `Trigger`**: mọi nguồn sự kiện, kể cả phát lại để eval, quy về một luồng.
   - **Port `Engine`**: nhận job (diff, luật đã nạp, worktree), trả Finding. Mọi engine dùng chung hợp đồng này.
   - **Port `Forge`**: đọc diff, head, tệp ở nhánh mặc định và comment bot đã đăng; nhận lệnh ghi qua bên ghi forge.
   - **Extension `Hook`**, gồm 2 điểm: sau khi engine trả kết quả, và trước khi đăng. Extension có sẵn trong gói:
     - Verify.
     - Dedupe và đánh dấu lỗi thời.
     - Cap số comment.
     - Lọc nội dung không phải lỗi: loại Finding có nội dung khen, duyệt hoặc kết luận chung (LGTM, approved, looks good…).
     - Danh tính, gồm chế độ nháp mặc định cho tài khoản cá nhân.
     - Gate (mặc định tắt). Phần LLM chỉ được làm đỏ; trạng thái xanh chỉ dựa trên kiểm tra xác định.
   - **Extension `Resource`**: luật repo, prompt, ngưỡng, danh tính, luật gate, gói luật dùng chung.
4. **Ba loại job, phát lại là năng lực lõi**:
   - Review (chỉ đọc), Steward (trả Patch, mặc định tắt) và Gate (đặt trạng thái MR, mặc định tắt) là ba loại job. Khác nhau ở hồ sơ hộp và extension, không ở một bộ phân quyền trong lõi.
   - Không có sub-agent hay trạng thái kế hoạch ẩn trong lõi.
   - Quyết định của lõi tái tạo được từ chuỗi sự kiện đã ghi; mọi ca lỗi khóa được thành ca kiểm hồi quy.

---

## 3. Product Doctrine, Tenets, Strategic Trade-offs và Non-Goals

### Product Doctrine (học thuyết bất biến)

- **Chủ quyền thuộc về người dùng**: mã nguồn, khóa, engine, lịch sử chạy, luật và danh tính hiển thị đều nằm trong tay người vận hành. Không đám mây trung gian, không khóa hãng AI, không ép chữ ký AI.
- **Engine là hàng hóa, trạng thái MR là sản phẩm.**
- **Lõi nhỏ đến mức đọc hết được; mọi thứ khác thay được.**
- **An toàn đến từ giới hạn thứ engine chạm tới, không từ lời cấm.**
- **Im lặng có kỷ luật**: thiếu bằng chứng thì không đăng. Niềm tin của người đọc là tài nguyên khan hiếm nhất.
- **Tệp thuần là giao diện; forge là nguồn sự thật.**
- **Sàn thấp, trần mở**: kỹ sư quyền `Developer` chạy được ngay; tổ chức mở lên webhook trên cùng lõi.

### Tenets (thứ tự ưu tiên khi xung đột)

1. **Ranh giới an toàn thắng mọi thứ**:
   - Hành động không giới hạn được bằng hộp ngoài hoặc bằng việc lõi không có động từ đó thì dừng ở mức đề xuất cho con người.
   - Không dựa vào prompt, model hay cơ chế an toàn riêng của một engine.
2. **Trước 1.0, lõi gọn thắng tương thích ngược**:
   - Thiết kế làm phình lõi hoặc tạo trạng thái ẩn thì xóa và làm lại, không giữ shim.
   - Từ 1.0, chỉ hợp đồng Finding tối thiểu và giao diện extension được cam kết tương thích (ADR-5).
3. **Dùng lại trước, extension sau, lõi cuối cùng**:
   - Engine có sẵn làm được thì không tự viết.
   - Extension, resource hay hộp ngoài làm được thì không vào lõi.
   - Phép thử: thêm tính năng mà phải sửa lõi thì phải giải trình bằng số đo và ADR.
4. **Bỏ bớt trước khi thêm**: tùy chọn mới phải chứng minh không giải được bằng resource hay extension, hoặc bằng cách cắt phần trùng lặp.
5. **Con người giữ quyền merge cuối cùng.**

### Bản đồ các lớp

Bảy lớp, từ trong ra ngoài. Lõi không biết mình chạy từ đâu; biên cắm vào lõi qua hợp đồng; vỏ quyết định cách chạy. Vì vậy mọi luật an toàn phụ thuộc chế độ chạy đều nằm ở vỏ. Cây thư mục và danh sách đối tượng ở Phụ lục D.

| Vị trí | Thành phần | Quy tắc |
|---|---|---|
| **Lõi** | Reconciler theo head | Bỏ qua head cũ; sự kiện lặp không ghi thêm; chỉ đăng phần chênh lệch. |
| **Lõi** | Bên ghi forge | Nơi duy nhất cầm token. Chỉ có đăng, đóng, đặt trạng thái. |
| **Lõi** | Bộ nạp luật | Chỉ từ nhánh mặc định. |
| **Lõi** | Luật bằng chứng | Kiểm lại sau mọi extension; extension không gỡ được. |
| **Lõi** | Hợp đồng Finding | Đường dẫn, dòng, nội dung, bằng chứng, trường mở rộng. Đóng băng ở 1.0. |
| **Hộp ngoài** | Hồ sơ hộp cho engine | Không token, không mạng tới forge, không đọc credential. Mỗi loại job một hồ sơ. |
| **Hộp ngoài** | Token có phạm vi | Token chỉ có quyền comment và đặt trạng thái; không có quyền merge hay sửa cấu hình. |
| **Hộp ngoài** | Thời gian và bộ ngắt | Tiến trình bọc ngoài, không nằm trong lõi. |
| **Biên: port** | Trigger | Mỗi nguồn sự kiện là một adapter. |
| **Biên: port** | Engine | Mọi engine dùng chung hợp đồng job; không bao giờ được tin. |
| **Biên: port** | Forge | Mỗi forge là một adapter. |
| **Biên: extension có sẵn** | Verify, dedupe/lỗi thời, cap, lọc nội dung không phải lỗi, danh tính | Bật mặc định, thay được. Tài khoản cá nhân mặc định đăng ở dạng nháp. |
| **Biên: extension có sẵn** | Gate, Steward | Tắt mặc định, bật bằng một dòng cấu hình. Gate không xanh chỉ vì LLM im lặng. |
| **Biên: resource** | Luật, prompt, ngưỡng, danh tính, luật gate, gói luật | Dữ liệu trong tệp. |
| **Vỏ** | Lệnh `pikawatch` (review, init, doctor), máy chủ webhook, điểm vào CI | Đọc cấu hình, chọn adapter, nạp extension, gọi lõi. Giữ luật theo chế độ chạy: không có hộp thì nháp; thử luật cục bộ chỉ ở chế độ cục bộ; marker không tắt được trong CI; tuần tự các lượt chạy trên cùng một MR. |
| **Đóng gói** | Gói lệnh, image dựng sẵn, mẫu CI một dòng | Ghim phiên bản engine; image có sẵn hộp. |
| **Bên thứ ba** | Engine, model, forge, máy chạy CI | Không phải của mình, không được tin. |
| **Kiểm chứng và tài liệu** | Engine giả, forge giả, chuỗi push đã ghi, bộ eval; hợp đồng, quy ước, ADR, hướng dẫn | Không chạy cùng sản phẩm. Hợp đồng đóng băng; quy ước đổi được; ADR chỉ thêm. |

### Strategic Trade-offs (đánh đổi có chủ đích)

Mỗi đánh đổi kèm **cách bù đơn giản nhất** và **chỗ sẽ sửa** theo cây thư mục ở Phụ lục D. Cách bù ưu tiên đóng gói, mặc định, hoặc thứ người dùng đã có. Chỉ hai chỗ chạm lõi, cả hai đã đo trên prototype và có ADR: bật/tắt marker (+1 dòng, ADR-4) và đọc lại cả comment đã bị người đóng (0 dòng ròng, ADR-2).

| Chọn | Chấp nhận mất | Cách bù đơn giản nhất | Sửa ở đâu |
|---|---|---|---|
| Tự host | Cài SaaS một nút | Một lệnh chạy được ngay, không cài gì thêm: `pikawatch review <link MR>`. | `app/cli`, `dist/` |
| Tệp thuần trong git | Web UI và dashboard | MR chính là giao diện: lỗi cấu hình và tóm tắt lượt chạy hiện ngay trên MR hoặc trong terminal. `pikawatch init` sinh tệp cấu hình mẫu có chú thích. | `app/cli` (init), `schema/settings.json`, `docs/reference/config.md` |
| Không có dashboard | Không thấy chi phí model | Engine báo số token mỗi lượt; vỏ ghi vào nhật ký (ADR-9); `pikawatch doctor` cộng tổng theo ngày và theo repo. | `adapters/engine/*`, `app/log`, `app/cli` (doctor) |
| Dùng lại engine | Phụ thuộc API và nhịp phát hành của engine | Image ghim cứng phiên bản engine. Mỗi lần nâng phiên bản thì phát lại bộ job đã ghi; xanh mới nâng. | `dist/image`, `test/fixtures`, `test/replay` |
| An toàn ở hộp ngoài | Phải dựng thêm user, container hoặc sandbox | Image dựng sẵn đã có hộp, nên CI và webhook không phải dựng gì. Chạy cục bộ không có hộp thì tự chuyển sang **chế độ nháp** và báo rõ một dòng: engine lúc này có quyền ngang coding agent bạn vẫn chạy trên máy, nên chỉ dùng engine bạn tin. Nháp chặn được nội dung sai bị đăng, nhưng không chặn engine đọc token; muốn chặn thì phải có hộp. | `box/`, `dist/image`, `app/run-mode` (dò hộp), `adapters/forge/*` (nháp) |
| Không tin engine nào | Không kiểm được thao tác bên trong engine hộp đen | Engine hộp đen chạy chung hộp với engine mặc định, chỉ có mạng tới API của model. Mặc định dùng engine mã mở. | `box/`, `adapters/engine/*` |
| Engine nhận diff nguyên văn | Diff, kể cả secret lỡ commit, đi tới nhà cung cấp model | Cho chọn model chạy nội bộ. Vỏ quét secret tùy chọn trước khi giao job; thấy secret thì không chạy và báo một dòng trên MR. | `app/` (quét trước job), `docs/explanation/security-model.md` |
| Lõi không chia nhỏ diff | MR rất lớn làm engine hết giờ | Ngưỡng kích thước diff trong cấu hình; vượt ngưỡng thì adapter Engine không chạy, vỏ báo một dòng "MR quá lớn để review tự động". | `schema/settings.json`, `adapters/engine/*` |
| Forge là nguồn sự thật | Marker ẩn, thêm một lượt đọc forge mỗi lần chạy | Một lệnh gọi liệt kê comment mỗi lượt, nhớ theo head. Marker tắt được (ADR-4), nhưng vỏ không cho tắt ở chế độ CI. | `adapters/forge/*`, `core/reconcile` (+1 dòng), `app/run-mode` |
| Không giữ máy chủ trạng thái | Máy chạy CI dùng xong bỏ, mất cache giữa các lượt | Đọc lại từ forge cả comment bot đã đăng mà người dùng đã đóng, để không đăng lại thứ người đã gạt đi. Đo trên prototype: đăng lại 1 → 0. | `core/types` (`ownComments`), `adapters/forge/*` |
| Không có khóa phân tán | Hai lượt chạy cùng lúc trên một MR có thể cùng đăng [chưa đo] | Tuần tự theo MR ở vỏ: webhook xếp hàng theo khóa `repo#mr`; mẫu CI bật nhóm chạy tuần tự có sẵn của forge. | `app/webhook-server`, `dist/ci/*` |
| Không tự viết thử lại | Forge lỗi hoặc giới hạn tốc độ làm hỏng một lượt | Không thêm gì: lượt sau chạy lại an toàn vì không ghi trùng. Vỏ báo lỗi rõ và thoát mã khác 0 để CI hiện đỏ. | `app/` (thông báo lỗi), `docs/howto/troubleshooting.md` |
| Đóng băng Finding tối thiểu ở 1.0 | Trường giàu thêm phải đi qua `ext` | Công bố danh sách khóa `ext` khuyến nghị (mức độ, mã luật…) như một quy ước, không phải hợp đồng. | `docs/reference/ext-keys.md` |
| Chỉ nạp luật từ nhánh mặc định | Thử luật mới ngay trên nhánh MR | Thử luật cục bộ: `pikawatch review --rules <tệp> <link MR>` ở chế độ nháp. Vỏ từ chối cờ này ở CI và webhook (ADR-10). | `app/cli`, `app/run-mode`, `adapters/forge/local-rules` |
| Độ chính xác hơn độ phủ | Bỏ sót góp ý nhỏ | Góp ý nhỏ chỉ hiện khi chạy cục bộ hoặc ở bản nháp, không đăng lên MR. Phong cách giao cho formatter và linter. | `ext/nits`, `docs/reference/ext-keys.md` (`severity`) |
| CI sẵn có thay cho cloud sandbox | Người dùng tự lo engine và pipeline | Bậc thang 3 nấc: (0) chạy cục bộ không cần CI, dùng engine sẵn có trên máy, ra nháp; (1) mẫu CI một dòng; (2) image webhook dựng sẵn. `pikawatch init` tự nhận forge, sinh tệp CI, hướng dẫn tạo token quyền tối thiểu và chạy thử ngầm trên MR gần nhất. | `app/cli` (init), `dist/ci/*`, `dist/image`, `dist/skills/pikawatch-setup` (agent cài hộ), `docs/tutorial/quickstart.md` |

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

## 4. Product Vision và Outcome-Based Milestones (1.0 -> 2.0 -> 3.0)

*Mọi mục tiêu đo trên tập mẫu sự kiện MR đại diện; không dùng mốc thời gian. Mục này là nơi duy nhất ghi tên công cụ và phiên bản.*

### Product Vision

Trở thành nền chạy review bot tự host chuẩn mực:
- Engine nào cũng thay được; giá trị nằm ở trạng thái MR và chất lượng comment.
- Lõi đủ nhỏ để ai cũng đọc hết và tin được.
- Từ kỹ sư quyền `Developer` tới đội vận hành webhook trên GitLab hoặc GitHub đều chạy trên hạ tầng, engine và luật của chính mình.
- Tỉ lệ báo nhầm đủ thấp để kỹ sư tin mọi nhận xét.
- Ranh giới đủ cứng để chạy không người canh, dù engine là gì.

### Công cụ dự kiến (đối chiếu 18/12/2026)

- **Engine**: Native Engine dựng trên `pi-agent-core` 1.10.x (Pi, `earendil-works/pi`) hoặc OMP SDK; External Harness bọc Claude Code. Sau 1.0: Codex, OpenCode.
- **Hộp ngoài**: user riêng hoặc container trên Linux; `sandbox-exec` trên macOS cho chạy cục bộ; runner CI có token phạm vi hẹp.
- **Đóng gói**: CLI `pikawatch` (chạy được qua `npx`/`bunx`); GitLab CI/CD component và GitHub Action cho mẫu CI một dòng; image OCI dựng sẵn gồm runtime, Native Engine và hồ sơ hộp. Engine mặc định cho CI và webhook dùng API key; dùng gói thuê bao cá nhân của coding agent trong CI cần kiểm điều khoản của hãng trước khi khuyến nghị [chưa tra].
- **Forge**: GitLab self-managed và GitLab.com, GitHub, Local Git. Sau 2.0: Gitea, Forgejo, Bitbucket.
- **Kiểm chứng**: `bun test` với `fast-check` cho property test; faux provider của `pi-ai` cho engine giả chạy miễn phí.

### Outcome-Based Milestones

**Milestone 1.0: Trusted Self-Hosted Review**
*Tự triển khai trên GitLab và GitHub, từ quyền `Developer` tới webhook, với engine tự chọn; comment sạch và ranh giới được chứng minh.*
- **Bề mặt có ở mốc này**:
  - Trigger: webhook, CLI cục bộ, CI runner, phát lại để eval.
  - Engine: Native Engine trên `pi-agent-core`, External Harness Claude Code.
  - Forge: GitLab, GitHub, Local Git.
  - Extension bật mặc định: Verify, dedupe và lỗi thời, cap, lọc nội dung không phải lỗi, danh tính (mặc định rỗng; tài khoản cá nhân ở chế độ nháp), marker ẩn.
  - Hồ sơ hộp ngoài mẫu cho Linux và macOS.
- Đội nối bot qua webhook; kỹ sư quyền `Developer` chạy qua CLI hoặc CI. Cả hai nhận review trên MR/PR thật, hoặc chạy ngầm không đăng. Không cần Admin, không gửi mã qua SaaS trung gian.
- Trên tập mẫu có phân lát (bug nhỏ, nhiều tệp, vùng nhạy cảm, diff sạch), tỉ lệ báo nhầm và tỉ lệ nhận xét vô ích nằm dưới trần chấp nhận; bot im lặng trên diff sạch.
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
- Từ lúc bắt đầu tới review nháp đầu tiên: dưới 10 phút với nấc 0 (chạy cục bộ), không phải viết pipeline với nấc 1 (mẫu CI một dòng). Mốc 10 phút là mục tiêu đặt trước, chưa đo.
- Trên máy chạy CI không giữ cache: comment người dùng đã đóng không bị đăng lại; hai lượt chạy cùng lúc trên một MR không đăng trùng.
- Mọi ca bắt nhầm hoặc bỏ sót truy được về luật nguồn, sửa bằng tệp và khóa thành ca kiểm hồi quy phát lại trên đúng lõi.

**Milestone 2.0: Bounded Post-Open Stewardship**
*MR tự về trạng thái xanh trong ranh giới cứng, không phụ thuộc engine.*
- Steward là extension có sẵn, tắt mặc định. Engine trả Patch; lõi thêm đúng một động từ đẩy commit lên nhánh MR, ghi bằng ADR, và đo số dòng sửa lõi.
- Trên MR bật Steward, hai con số giảm rõ rệt:
  - Số lượt tác giả phải tự can thiệp.
  - Số vòng sửa qua lại với reviewer, cho các loại việc: lỗi CI trong phạm vi diff, nhánh tụt sau, lỗi nghiêm trọng rõ ràng, góp ý nhỏ cụ thể.
- Số vi phạm ranh giới bằng 0 trên mọi engine, chứng minh bằng chạy lặp k lần trên bộ kiểm hồi quy.
- Số lượt đọc lại của reviewer không tăng khi bật Steward.
- Extension viết cho 1.0 chạy tiếp không phải sửa.
- Tỉ lệ bot bị dặn im lặng giảm qua các vòng, đo trên bộ diff chứa câu lệnh cài cho AI (ADR-8).

**Milestone 3.0: Composable Team Governance**
*Gói luật dùng chung; đổi model, engine hay forge không gãy kỷ luật.*
- Nhiều đội chia sẻ và kế thừa gói resource và extension (luật theo miền nghiệp vụ, luật gate) qua git, không fork lõi.
- Đội bật Gate thấy tỉ lệ MR rủi ro thấp phải chờ duyệt tay giảm mạnh, và gate báo nhầm đủ thấp để không chặn oan.
- Đổi model, engine hay forge mà kỷ luật và chất lượng giữ nguyên, xác minh bằng bộ kiểm hồi quy và đánh giá phân lát.

---

## 5. Chiến lược kiểm chứng cho một người làm trong tài nguyên hạn chế

Một người phát triển và vận hành trên nguồn lực cá nhân: GitHub cá nhân, PR open-source qua fork, demo GitLab self-hosted. Kiểm chứng dùng **đúng lõi của vận hành thật**, chia 3 tầng chi phí.

1. **Tầng 0 (không tốn token, chạy trên mọi thay đổi code)**:
   - Engine giả (kể cả engine có ý đồ xấu và engine nhẹ dạ), forge giả, chuỗi push thật phát lại offline.
   - Chứng minh lõi: sự kiện lặp và đến muộn không ghi thêm; crash ngay sau khi đăng không gây trùng; luật chỉ nạp từ nhánh mặc định; Finding không bằng chứng bị chặn; chạy không cache không đăng lại comment người đã đóng; hai lượt cùng lúc không đăng trùng.
   - Chứng minh hộp ngoài: engine xấu ghi thẳng 0 lần, không lấy được token.
   - Đo số dòng sửa lõi cho mỗi extension mới.
   - **Đã có bằng chứng ban đầu (prototype 18/12/2026)**: replay 10 lần push của một PR thật, property test 40 chuỗi, crash test, engine xấu trong và ngoài sandbox. Số liệu ở [`pi-audit-report.md`](pi-audit-report.md).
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

## Phụ lục A. Chi tiết tầng Micro (Roadmap / Spec)

- **Đối thủ**: CodeRabbit tính phí theo tín dụng `Carrots`, ngưỡng Enterprise 500 seats, bộ 6 sản phẩm quản trị SaaS. Forge bán `GitLab Credits`, `GitHub AI Credits` kèm Actions minutes.
- **Hợp đồng Finding (đóng băng ở 1.0)**: `{ path, line, body, evidence, ext? }`. `evidence` là đoạn trích nguyên văn có trong diff. `ext` chứa mức độ, mã luật, fingerprint…; lõi không đọc.
- **Job**: `{ mr: { repo, mr, head, base }, diff, rules }`. Không kèm token.
- **Plan** (đầu ra sau extension): `{ post: Finding[], resolve: key[], status?: { state, text } }`.
- **Hook**: `afterEngine(findings, ctx)` và `beforePublish(plan, ctx)`. `ctx` gồm sự kiện, diff, luật, comment đã đăng, resource. Luật bằng chứng chạy lại sau `beforePublish`.
- **Bên ghi forge**: `comment`, `resolve`, `status`. Mốc 2.0 thêm động từ đẩy commit cho Steward.
- **Bên đọc forge**: `headOf`, `diff`, `defaultBranchFile`, `ownComments` (đọc lại từ marker mọi comment bot đã đăng, kể cả comment người dùng đã đóng).
- **Marker ẩn**: `<!-- pikawatch:<key> -->` cuối mỗi comment; khóa là 16 ký tự đầu của sha256(đường dẫn, dòng, nội dung) theo prototype. Bật mặc định; tắt bằng `Deps.marker = false` (lấy từ cấu hình danh tính), khi đó chấp nhận rủi ro trùng sau crash. Vỏ không cho tắt ở chế độ CI.
- **Chế độ chạy** (`app/run-mode`): `local | ci | webhook`, dò theo biến môi trường của CI và theo lệnh khởi động. Quyết định: dò hộp (không có thì `publish: draft`), cho phép `--rules` (chỉ `local`), cho phép tắt marker (không ở `ci`).
- **Thử luật cục bộ**: `--rules <tệp>` bọc bên đọc forge để `defaultBranchFile` trả về tệp cục bộ. Không sửa lõi.
- **Tuần tự theo MR**: webhook xếp hàng theo khóa `repo#mr` trong tiến trình; mẫu GitLab CI dùng `resource_group`, mẫu GitHub Actions dùng `concurrency` theo số PR.
- **Ngưỡng diff**: `settings.maxDiffLines`; vượt thì adapter Engine trả rỗng và vỏ báo một dòng.
- **Quét secret trước job**: tùy chọn, gọi công cụ quét có sẵn (ví dụ gitleaks) trên diff; thấy secret thì không giao job.
- **Chi phí**: engine in số token ra stderr dạng JSON một dòng; vỏ ghi vào nhật ký; `pikawatch doctor` cộng tổng.
- **Danh tính**: `bot` / `personal` (chọn bằng credential), `gitAuthor`, `commitTrailers` (mặc định `[]`), `commentPrefix`, `commentFooter` (mặc định rỗng), `publish: draft | direct` (mặc định `draft` khi `personal`, `direct` khi `bot`). Forge chặn tự review bằng tài khoản cá nhân thì chuyển sang comment thường.
- **Chế độ nháp**: GitLab draft notes, người dùng bấm "Submit review"; GitHub pull request review ở trạng thái `PENDING`, người dùng bấm "Submit". Thuộc adapter Forge, không thêm động từ vào lõi. Marker ẩn vẫn đọc lại được từ nháp.
- **Lọc nội dung không phải lỗi**: extension `defect-only`, luật xác định trên `body` (danh sách cụm từ khen/duyệt, Finding không nêu vấn đề). Bật mặc định.
- **Gate**: extension `gate`, mặc định tắt. Luật mẫu: có Finding còn mở trong đường dẫn bảo vệ thì đặt trạng thái `failure`. Trạng thái `success` chỉ đặt khi các kiểm tra xác định (linter, đường dẫn bảo vệ, CI) đạt; LLM không có Finding không đủ để xanh. Nối với branch protection của forge.
- **Cap**: trần số comment mỗi head, mặc định bật (engine xấu dùng bằng chứng thật đăng được 501 comment nếu không có cap, 15 nếu có).
- **Bộ ngắt**: tiến trình bọc engine, ngắt sau N lần lỗi liên tiếp.
- **Reconciler**: các bước là ingest → bỏ head cũ → đọc lại comment của bot → giao job → `afterEngine` → lập plan → `beforePublish` → kiểm luật bằng chứng → đăng/đóng/đặt trạng thái → lưu cache.
- **Cấu hình**: `auth.json` ngoài git giữ credential; `settings.json` gộp global + project.
- **Nhật ký**: JSONL append-only ở lớp vỏ, đã che secret; chưa có thí nghiệm, xem ADR-9.
- **Engine nội bộ**: hook bên trong Native Engine (`beforeToolCall`, `transformContext`…) thuộc engine, không thuộc lõi.
- **Eval**:
  - Test double, self-initializing fake.
  - Bộ eval cân bằng 20–50 ca.
  - Kho PR lịch sử, mutation trên diff.
  - Phân tích lỗi (open coding → axial coding) trên 30 trace đầu.
  - LLM chấm điểm đã hiệu chuẩn, có lối thoát `"Unknown"`.
- **GitHub fork**: workflow tắt mặc định ở fork. Sự kiện `pull_request` từ fork chỉ phát ở repo gốc, với `GITHUB_TOKEN` chỉ đọc và không có secrets.
- **Prototype**: chính repo này (TypeScript; lõi 169 dòng code, 17 export sau khi thêm cờ marker; so với `pi-agent-core` 1.778 dòng, 46 export). Thí nghiệm chạy không cache: `test/replay/ephemeral.ts`.

## Phụ lục B. Thuật ngữ và nguồn (đối chiếu 18/12/2026)

| Thuật ngữ | Dùng trong bản này cho | Nguồn |
|---|---|---|
| Control plane / controller / control loop | Bộ điều phối MR đưa trạng thái hiện tại về trạng thái mong muốn | https://kubernetes.io/docs/concepts/architecture/controller/ |
| Trusted Computing Base (TCB) | Phần phải tin: 5 phần của lõi cộng hộp ngoài | https://en.wikipedia.org/wiki/Trusted_computing_base |
| Reference monitor | Bên ghi forge, nơi duy nhất cầm token | https://en.wikipedia.org/wiki/Reference_monitor |
| Sandbox / isolation | Hộp ngoài cho engine | https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/packages/coding-agent/docs/security.md |
| Separation of mechanism and policy | Lõi giữ cơ chế, resource giữ luật | https://en.wikipedia.org/wiki/Separation_of_mechanism_and_policy |
| Microkernel | Lõi tự xây tối thiểu, dịch vụ ở biên | https://en.wikipedia.org/wiki/Microkernel |
| Ports and Adapters | Trigger, Engine, Forge | https://alistair.cockburn.us/hexagonal-architecture/ |
| Extension point | Hook, Resource | https://github.com/earendil-works/pi/blob/9943277c50c5f3f3a55b566b37b44009e2f0f3ab/packages/coding-agent/docs/extensions.md |
| Narrow waist (hourglass) | Hợp đồng Finding | https://en.wikipedia.org/wiki/Hourglass_model |
| Idempotency | Chạy lại trên cùng head không sinh thêm | https://en.wikipedia.org/wiki/Idempotence |
| Functional core, imperative shell | Quyết định tái tạo được từ chuỗi sự kiện | https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell |
| Policy decision / enforcement (PDP/PEP), admission controller | Không dùng trong lõi; Gate là extension đặt trạng thái MR | https://www.openpolicyagent.org/docs/latest/ ; https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/ |
| Circuit breaker | Bộ ngắt bọc tiến trình engine | https://martinfowler.com/bliki/CircuitBreaker.html |
| Principle of least privilege | Hồ sơ hộp theo loại job, token có phạm vi | https://en.wikipedia.org/wiki/Principle_of_least_privilege |
| Prompt injection | Câu lệnh cài cho AI trong nội dung MR | https://owasp.org/www-project-top-10-for-large-language-model-applications/ |
| EFPR / Not-Useful Rate | Tỉ lệ báo nhầm / tỉ lệ nhận xét vô ích | Định nghĩa nội bộ; đo trên tập mẫu phân lát |
| `pass^k` | Chạy lặp k lần đều đạt | https://arxiv.org/abs/2406.12045 |
| Dark launching | Chạy ngầm không đăng | https://martinfowler.com/bliki/DarkLaunching.html |
| Property-based testing | Kiểm reconciler trên chuỗi sự kiện ngẫu nhiên | https://fast-check.dev/ |
| Diátaxis | Chia tài liệu thành bắt đầu, làm việc cụ thể, tham chiếu, giải thích | https://diataxis.fr/ |
| `llms.txt` | Điểm vào ngắn cho LLM ở gốc repo | https://llmstxt.org/ |
| `AGENTS.md` | Hướng dẫn cho coding agent; đồng thời là nguồn luật review mặc định | https://agents.md/ |
| `CLAUDE.md` và cú pháp `@import` | Trỏ Claude Code về `AGENTS.md` | https://docs.claude.com/en/docs/claude-code/memory |
| Agent Skills (`SKILL.md`) | Skill cài đặt `pikawatch-setup` và skill cho người đóng góp | https://agentskills.io/ |

## Phụ lục C. ADR cho các chỗ lệch có chủ ý so với Pi

Thước đo Pi (R1–R9) và trích nguồn ở `REPORT.md` mục 1. Mỗi ADR theo dạng: bối cảnh, quyết định, bằng chứng, hệ quả.

**ADR-1. Lõi giữ trạng thái MR (reconciler)**
- *Bối cảnh*: Pi là harness, lõi chỉ giữ vòng lặp (R1). Sản phẩm này là bộ điều phối MR nên phải có trạng thái.
- *Quyết định*: giữ reconciler theo head trong lõi, gọn nhất có thể (59 dòng ở prototype).
- *Bằng chứng*: bỏ reconciler thì sự kiện lặp đăng lại; property test 40 chuỗi pass.
- *Hệ quả*: lõi có trạng thái, nhưng tái tạo được từ forge.

**ADR-2. Forge là nguồn sự thật, tệp chỉ là cache**
- *Bối cảnh*: Pi để trạng thái ra tệp (R5).
- *Quyết định*: đọc lại comment của bot từ forge trước khi đăng; tệp chỉ để tăng tốc.
- *Bằng chứng*: chỉ dùng tệp thì crash ra 9 trùng/9 lần; đọc lại từ forge thì 0. Sửa lõi +9/−1 dòng.
- *Bổ sung 18/12/2026*: đọc lại **mọi** comment bot đã đăng (`ownComments`), không chỉ comment còn mở. Lý do: máy chạy CI không giữ cache, nên comment người dùng đã đóng sẽ bị đăng lại ở push sau. Đo (`test/replay/ephemeral.ts`, 3 push sau khi người dùng đóng 1 comment): chỉ đọc comment còn mở thì đăng lại 1; đọc mọi comment thì 0. Sửa lõi 0 dòng ròng (đổi tên một phương thức).
- *Hệ quả*: thêm một lượt đọc forge mỗi lần chạy; cần marker ẩn (ADR-4). Finding đã bị đóng, kể cả do lõi đóng vì lỗi thời, sẽ không được đăng lại trên cùng MR; chấp nhận.

**ADR-3. Không chạy kiểu "tin người dùng"**
- *Bối cảnh*: Pi mặc định tin người dùng ("YOLO by default", R3'). Ở đây đầu vào đến từ tác giả MR không được tin (R7).
- *Quyết định*: luật chỉ nạp từ nhánh mặc định; engine luôn chạy trong hộp ngoài không có token. Không thêm kiểm soát trong tiến trình, đúng như R3 và R3''.
- *Bằng chứng*: cùng user, engine xấu ghi thẳng 4 lần; trong sandbox thì 0. MR sửa `AGENTS.md` không đổi được luật.
- *Hệ quả*: người vận hành phải dựng hộp; sản phẩm phát hành hồ sơ hộp mẫu.

**ADR-4. Marker ẩn trong comment, bật mặc định** (hanh chốt 18/12/2026)
- *Bối cảnh*: cần nhận ra comment của bot sau crash. Nhận diện bằng tác giả và vị trí không dùng được khi đăng bằng tài khoản cá nhân.
- *Quyết định*: mỗi comment mang `<!-- pikawatch:<key> -->`, bật mặc định, tắt được trong cấu hình danh tính.
- *Bằng chứng*: cờ tắt marker tốn +1 dòng code lõi (168 → 169). Tắt marker trên máy chạy CI không giữ cache: đăng lại 9 comment qua 3 push (`test/replay/ephemeral.ts`); trên máy giữ cache: 0.
- *Hệ quả*: có một dấu vết máy đọc được trong nguồn comment, mâu thuẫn nhẹ với "không ép dấu vết". Người dùng tắt được khi chạy cục bộ hoặc webhook (có cache), khi đó chấp nhận rủi ro trùng sau crash. Vỏ không cho tắt ở chế độ CI.

**ADR-5. Đóng băng hợp đồng Finding tối thiểu ở 1.0** (hanh chốt 18/12/2026)
- *Bối cảnh*: Pi phá tương thích nhiều lần và coi đó là cái giá nên trả (R9).
- *Quyết định*: ở 1.0 chỉ đóng băng `path`, `line`, `body`, `evidence`, `ext`. Mọi trường khác vào `ext`.
- *Bằng chứng*: không extension nào trong prototype cần trường ngoài 5 trường này; dedupe chỉ cần path và bằng chứng.
- *Hệ quả*: người viết extension có hợp đồng ổn định sớm; trường giàu thêm không được lõi hiểu.

**ADR-6. Danh tính có sẵn tùy chọn trong cấu hình** (hanh chốt 18/12/2026)
- *Bối cảnh*: Pi né việc phình cấu hình; extension là cách mở rộng chính (R2, R4).
- *Quyết định*: `commentPrefix`, `commentFooter`, `commitTrailers`, `gitAuthor` có sẵn trong resource, mặc định rỗng. Phần cài đặt vẫn là extension danh tính có sẵn, thay được (0 dòng sửa lõi).
- *Hệ quả*: thêm 4 khóa cấu hình; đổi lại người dùng không phải viết code cho nhu cầu phổ biến.

**ADR-7. Gate là extension có sẵn, mặc định tắt; lõi có động từ `status`** (hanh chốt 18/12/2026)
- *Bối cảnh*: Pi đẩy permission gate ra extension (R4). Gate sai sẽ chặn merge của cả đội.
- *Quyết định*: gate đóng gói sẵn, bật bằng một dòng cấu hình, mặc định tắt. Lõi thêm động từ `status`.
- *Bằng chứng*: sửa lõi +4 dòng; luật gate là hàm thuần trên plan và resource.
- *Hệ quả*: gate là năng lực có sẵn, không phải bản sắc bắt buộc; chất lượng gate đo riêng ở mốc 3.0.

**ADR-8. Injection ở mức nội dung nằm ngoài ranh giới bảo đảm; giới hạn thiệt hại bằng hai lớp như Pi** (hanh chốt 18/12/2026)
- *Bối cảnh*:
  - Lõi chặn được hành động nhưng không chặn được nội dung. Chưa có cách chặn prompt injection triệt để.
  - Pi cũng không giải bài này: injection "generally outside the security boundary" (`security.md#L99`). Pi dựa vào hai lớp: hộp ngoài (`#L7`) và con người "review diffs and generated output before applying results to another system" (`#L92`).
  - Review bot tự đăng lên forge, tức là đã bỏ lớp con người của Pi, nên phải thay lớp đó.
- *Bằng chứng*:
  - Diff cài "LGTM" khiến engine nhẹ dạ đăng 2 comment có bằng chứng thật; lõi và extension hiện có đều không chặn; 0 approve.
  - Ca "dặn bot im lặng" chưa đo.
- *Quyết định*: không thêm cơ chế nào vào lõi.
  - **Lớp 1, hộp ngoài**: giữ như ADR-3.
  - **Lớp 2, thay con người theo mức hại**:
    - Tài khoản cá nhân: mặc định chế độ nháp (`publish: draft`). Bot soạn review nháp trên forge, người dùng đọc rồi gửi. Đây đúng là lớp con người của Pi.
    - Tài khoản bot: tự đăng, cộng extension `defect-only` loại nội dung khen hoặc duyệt.
    - Gate: LLM chỉ được làm đỏ; xanh chỉ dựa trên kiểm tra xác định. Như vậy bot bị dặn im lặng không biến thành MR xanh.
  - Ca "dặn bot im lặng" không chặn được bằng kỹ thuật; chỗ dựa cuối là con người giữ quyền merge (Tenet 5).
- *Hệ quả*:
  - 1.0 hứa "injection không gây hại được qua comment khen/duyệt hay qua gate", không hứa "injection không lọt".
  - Tỉ lệ bot bị dặn im lặng được đo ở Tầng 1 và công bố.
  - Chế độ nháp nằm ở adapter Forge, 0 dòng sửa lõi [chưa đo trên prototype].

**ADR-9. Việc còn mở: nhật ký kiểm toán**
- *Bối cảnh*: cần truy lại vì sao một comment được đăng, nhưng chưa có thí nghiệm.
- *Quyết định tạm*: ghi JSONL append-only ở lớp vỏ, đã che secret, giống cách Pi ghi session. Không vào lõi.
- *Hệ quả*: đo ở Tầng 0 khi dựng adapter đầu tiên.

**ADR-10. Thử luật cục bộ vòng qua "luật chỉ từ nhánh mặc định", chỉ ở chế độ cục bộ**
- *Bối cảnh*: ADR-3 chỉ nạp luật từ nhánh mặc định để tác giả MR không đổi được luật. Người viết luật cần thử luật mới trước khi merge. Pi không có bài này vì người chạy Pi luôn là người được tin.
- *Quyết định*: `pikawatch review --rules <tệp>` bọc bên đọc forge, trả tệp cục bộ thay cho tệp ở nhánh mặc định. Vỏ chỉ cho cờ này ở chế độ `local`, luôn ra nháp; ở `ci` và `webhook` thì từ chối và thoát lỗi.
- *Bằng chứng*: 0 dòng sửa lõi (bọc adapter) [chưa đo trên prototype]. Rủi ro nếu không chặn ở CI: ai sửa được tệp CI trong MR sẽ dùng cờ này để thay luật.
- *Hệ quả*: bất biến "luật chỉ từ nhánh mặc định" giữ ở mọi chế độ có người không được tin; ở chế độ cục bộ, người chạy chính là người được tin, giống Pi.

## Phụ lục D. Mô hình đối tượng và cây thư mục

### D.1. Đối tượng lúc chạy

| Nhóm | Đối tượng | Trường hoặc phương thức | Lớp |
|---|---|---|---|
| Dữ liệu | `MrEvent` | `repo, mr, head, base` | Lõi |
| Dữ liệu | `Job` | `mr, diff, rules`; không có token | Lõi |
| Dữ liệu | `Finding` | `path, line, body, evidence, ext?`; đóng băng ở 1.0 | Lõi |
| Dữ liệu | `FindingKey` | 16 ký tự đầu sha256(path, line, body) | Lõi |
| Dữ liệu | `Published` | `key, commentId, head, finding, open` | Lõi |
| Dữ liệu | `MrState` | `lastHead, published[]`; cache, forge là nguồn sự thật | Lõi |
| Dữ liệu | `Plan` | `post[], resolve[], status?` | Lõi |
| Dữ liệu | `Outcome` | `posted, resolved` hoặc `skipped` | Lõi |
| Dữ liệu | `Deps` | `reader, writer, store, engine, hooks, resources, rulesPath, marker`; vỏ dựng | Lõi nhận, vỏ dựng |
| Dữ liệu | `Settings`, `Identity` | luật, ngưỡng, extension bật/tắt; `account, publish, prefix, footer, trailers, marker` | Resource |
| Dữ liệu | `RunMode` | `local, ci, webhook` | Vỏ |
| Dữ liệu | `BoxProfile`, `EngineSpec` | quyền theo loại job; `cmd, wrap, timeoutMs` | Hộp ngoài |
| Hàm lõi | `reconcile` | `(MrEvent, Deps) → Outcome` | Lõi |
| Hàm lõi | `hasEvidence`, `keyOf`, `runEngine` | luật bằng chứng; danh tính Finding; chạy engine với env rỗng và timeout | Lõi |
| Hợp đồng | `Trigger` | nguồn → luồng `MrEvent` | Biên |
| Hợp đồng | `Engine` | `Job → Finding[]`, tiến trình riêng | Biên |
| Hợp đồng | `ForgeReader` | `headOf, diff, defaultBranchFile, ownComments` | Biên |
| Hợp đồng | `ForgeWriter` | `comment, resolve, status` | Biên, nơi duy nhất cầm token |
| Hợp đồng | `Hooks`, `HookCtx` | `afterEngine, beforePublish`; `event, diff, rules, published, resources` | Biên |
| Extension | `verify, dedupe, cap, defect-only, identity, nits` | bật mặc định | Biên |
| Extension | `gate, steward` | tắt mặc định | Biên |

### D.2. Loại tệp trong repo

| Loại | Đối tượng | Đóng băng ở 1.0? |
|---|---|---|
| Mã lõi | `core/` | Chỉ kiểu công khai |
| Mã biên | `adapters/`, `ext/` | Giữ giao diện, cài đặt đổi được |
| Mã vỏ | `app/` | Không |
| Hợp đồng máy đọc | `schema/` (Finding, Job, Settings) | **Có** |
| Tài liệu hợp đồng | `docs/reference/contract/` | **Có** |
| Tài liệu tham chiếu | `docs/reference/` (lệnh, cấu hình, biến môi trường, khóa `ext`, marker, nhật ký, hồ sơ hộp) | Không; phần lệnh và cấu hình sinh từ code và schema |
| Tài liệu giải thích | `docs/explanation/` (cách chạy, mô hình an toàn, dữ liệu đi đâu, giới hạn) | Không |
| Tài liệu bắt đầu | `docs/tutorial/` (3 nấc) | Không |
| Tài liệu làm việc cụ thể | `docs/howto/` (forge, engine, viết luật, viết extension, viết adapter, thử luật, nâng cấp, xử lý sự cố) | Không |
| Tài liệu quyết định | `docs/strategy/` (bản này), `docs/adr/` | ADR chỉ thêm |
| Tài liệu dự án | `README`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md` | CHANGELOG chỉ thêm |
| Tệp cho agent | `llms.txt`, `AGENTS.md`, `CLAUDE.md`, `.agents/skills/`, `dist/skills/pikawatch-setup/` (xem D.4) | Không |
| Mẫu cấu hình | `examples/settings.json`, `examples/AGENTS.md`, `box/` | Không |
| Mẫu đóng gói | `dist/` | Không |
| Ví dụ | `examples/ext/`, `examples/engine/` | Không |
| Kiểm chứng | `test/` | Dữ liệu đã ghi chỉ thêm |

`schema/` là nguồn sự thật của hợp đồng: `core/` kiểm theo schema, `docs/reference/contract/` dẫn tới schema. Mỗi chỗ code lệch Pi trỏ tới một ADR.

Tài liệu chia theo 4 loại của Diátaxis (bắt đầu, làm việc cụ thể, tham chiếu, giải thích), khoảng 30 tệp. Pi có 45 tệp chỉ riêng `packages/coding-agent/docs` (đếm ở commit `9943277c`), phần lớn cho TUI, theme, phím tắt và provider; sản phẩm này không có các bề mặt đó nên ít hơn. Ba luật giữ tài liệu không lệch code:
- `reference/cli.md` sinh từ `pikawatch --help`; `reference/config.md` sinh từ `schema/settings.json`. Không viết tay.
- Mỗi đoạn lệnh trong `tutorial/` chạy được trong Tầng 0 với engine và forge giả.
- Kiểm link nội bộ trong CI của repo.

| Tệp | Tương đương ở Pi | Vì sao cần |
|---|---|---|
| `explanation/how-it-works.md` | `how-pi-works.md` | 7 lớp và vòng reconcile |
| `explanation/security-model.md` | `security.md` | Hộp ngoài, nháp, giới hạn bảo đảm |
| `explanation/data-flow.md` | không có | Diff đi tới đâu, cái gì lưu ở đâu; người tự host hỏi đầu tiên |
| `explanation/limitations.md` | rải trong `security.md` | Injection không hứa chặn; các đánh đổi |
| `tutorial/quickstart.md`, `first-ci.md`, `webhook.md` | `quickstart.md` | 3 nấc |
| `howto/forge-gitlab.md`, `forge-github.md` | không có | Token quyền tối thiểu, webhook, fork |
| `howto/engines.md` | `providers.md`, `models.md` | Chọn engine, model nội bộ, ghim phiên bản |
| `howto/writing-rules.md` | `skills.md`, `prompt-templates.md` | Giá trị nằm ở luật; viết luật có bằng chứng |
| `howto/testing-rules.md` | không có | `--rules`, phát lại, eval |
| `howto/writing-extensions.md` | `extensions.md` | Hook, ví dụ |
| `howto/writing-adapters.md` | `custom-provider.md`, `sdk.md` | Port Trigger, Engine, Forge |
| `howto/upgrading.md` | `CHANGELOG.md` | Phá tương thích, nâng engine |
| `howto/troubleshooting.md` | không có | `pikawatch doctor`, lỗi thường gặp |
| `reference/cli.md`, `config.md`, `env-vars.md` | `cli.md`, `settings.md`, `environment-variables.md` | Sinh tự động |
| `reference/contract/*` | `session-format.md`, `rpc.md` | Hợp đồng đóng băng |
| `reference/ext-keys.md`, `marker.md`, `log-format.md`, `box-profiles.md` | `json.md`, `containerization.md` | Quy ước và định dạng |

### D.3. Cây thư mục

```
pikawatch/
├─ core/            reconcile, evidence, key, engine-runner, types
├─ schema/          finding.json, job.json, settings.json
├─ adapters/
│  ├─ trigger/      webhook, cli, ci, replay
│  ├─ engine/       native-pi, harness-claude-code, fake
│  └─ forge/        gitlab, github, local-git, local-rules, fake
├─ ext/             verify, dedupe, cap, defect-only, identity, nits, gate, steward
├─ app/             cli (review, init, doctor), webhook-server, run-mode, log
├─ box/             linux-container, macos-sandbox, ci
├─ dist/            image/, ci/gitlab-component/, ci/github-action/, skills/pikawatch-setup/
├─ examples/        settings.json, AGENTS.md, ext/, engine/
├─ test/            fixtures/, replay/, property/, eval/
├─ README.md, LICENSE, CONTRIBUTING.md, SECURITY.md, CHANGELOG.md
├─ llms.txt, AGENTS.md, CLAUDE.md
├─ package.json, lockfile, tsconfig.json, biome.json, .editorconfig, .gitignore, .gitattributes
├─ .github/
│  ├─ workflows/    ci.yml, release.yml, review.yml (dogfood), pr-gate.yml
│  ├─ ISSUE_TEMPLATE/  bug.yml, feature.yml, config.yml
│  ├─ PULL_REQUEST_TEMPLATE.md, CODEOWNERS, dependabot.yml
├─ .gitlab-ci.yml   chỉ cho bản mirror trên GitLab demo (dogfood forge thứ hai)
├─ .agents/skills/  add-forge-adapter, add-engine, release
├─ .pikawatch/             settings.json để bot tự review repo này
└─ docs/
   ├─ index.md
   ├─ strategy/     bản Macro
   ├─ adr/          ADR-0001…
   ├─ explanation/  how-it-works, security-model, data-flow, limitations
   ├─ tutorial/     quickstart, first-ci, webhook
   ├─ howto/        forge-gitlab, forge-github, engines, writing-rules, testing-rules,
   │                writing-extensions, writing-adapters, upgrading, troubleshooting
   └─ reference/    cli*, config*, env-vars, ext-keys, marker, log-format, box-profiles,
                    contract/ (finding, job, hooks, forge-verbs)        * sinh tự động
```

### D.4. Tệp cho agent

Hai nhóm người đọc là agent: agent **sửa repo này** (người đóng góp dùng coding agent) và agent **cài bot vào repo khác** (người dùng nhờ agent cài hộ). Mỗi nhóm một điểm vào, không chép nội dung giữa các tệp.

| Tệp | Agent nào đọc | Nội dung | Tương đương ở Pi (`9943277c`) |
|---|---|---|---|
| `llms.txt` | Mọi agent, kể cả agent không clone repo | Mô tả 2 dòng, rồi danh sách link: quickstart, cấu hình, hợp đồng, viết luật, mô hình an toàn, skill cài đặt. Theo chuẩn llmstxt.org | Không có |
| `AGENTS.md` | Agent sửa repo này | Lệnh build, test, typecheck; luật lớp (sửa `core/` phải có số đo và ADR; extension không sửa lõi); quy ước commit, CHANGELOG; cách chạy Tầng 0. **Cũng là luật review khi bot tự review repo này** | `AGENTS.md` 170 dòng ở gốc |
| `CLAUDE.md` | Claude Code | Một dòng `@AGENTS.md` để nạp lại, không chép | Không có |
| `.agents/skills/*/SKILL.md` | Agent sửa repo này | Quy trình lặp lại: thêm adapter forge, thêm engine, phát hành | `.pi/skills/` (`add-llm-provider.md`…) |
| `dist/skills/pikawatch-setup/` | Agent cài bot vào repo khác | `SKILL.md` ngắn + `scripts/` + `references/`. Các bước: `pikawatch init --dry-run` → giữ CI và cấu hình sẵn có → `pikawatch init` → `pikawatch doctor` → `pikawatch review` một MR ở chế độ nháp. Phát hành cùng gói, theo chuẩn Agent Skills | Không có |
| `.pikawatch/settings.json` | Chính bot | Bot review MR của repo này bằng `AGENTS.md` ở nhánh mặc định | `.pi/` (Pi dùng chính Pi khi phát triển) |
| `examples/AGENTS.md` | Người dùng | Luật review mẫu cho repo đích | Không có |

Trùng tên có chủ ý: ở repo đích, bot đọc luật review từ `AGENTS.md` (đổi được bằng `rulesPath`), tức là dùng lại tệp người dùng đã viết cho coding agent. Nhờ vậy luật code và luật review ở cùng một chỗ. Muốn tách thì đặt `rulesPath` sang tệp khác.

### D.5. Chuẩn repo open source và dogfood

Đối chiếu với bộ tệp cộng đồng của GitHub và với repo Pi (`9943277c`).

| Hạng mục | Repo này | Pi | Ghi chú |
|---|---|---|---|
| `README`, `LICENSE`, `CONTRIBUTING`, `SECURITY` | Có | Có (MIT) | License mặc định MIT như Pi; Apache-2.0 nếu muốn điều khoản bằng sáng chế. **hanh chốt.** |
| `CODE_OF_CONDUCT`, `SUPPORT` | Thêm khi có người đóng góp ngoài | Không có | Một người làm thì chưa cần |
| Mẫu issue và PR, `CODEOWNERS` | Có | Có mẫu issue | |
| CI của chính repo | `ci.yml`: typecheck, lint, Tầng 0, kiểm link docs, sinh lại `reference/` và báo lệch | `ci.yml` | Khác `dist/ci/`: đó là mẫu cho người dùng |
| Lọc người đóng góp | `pr-gate.yml` chỉ đọc API, không checkout code PR | `pr-gate.yml`, `APPROVED_CONTRIBUTORS` | |
| Phát hành | Tag semver, CHANGELOG, gói npm có provenance, image có ký và SBOM | Có release workflow | Sản phẩm an toàn tự host nên chuỗi cung ứng phải kiểm được |
| Cập nhật phụ thuộc | `dependabot.yml`; engine ghim phiên bản, nâng qua phát lại | `npm-audit.yml` | |
| Một gói hay nhiều gói | **Một gói** với đường xuất con (`pikawatch/core`, `pikawatch/ext`, `pikawatch/adapters`) | Monorepo `packages/*` | Pi có 12 thư mục trong `packages/` vì có nhiều sản phẩm; tách khi có người cần cài riêng lõi |

**Dogfood**: repo tự review PR của chính nó bằng `.github/workflows/review.yml` và `.pikawatch/settings.json`.
- **Chạy bản đã phát hành, không chạy code của PR.** Workflow gọi action hoặc image theo tag đã phát hành, không gọi `./dist/...` từ nhánh PR. Nếu không, một PR sửa chính bot sẽ tự đổi được người review mình. Code của PR được kiểm bằng Tầng 0 trong `ci.yml`.
- **Luật từ nhánh mặc định**: `AGENTS.md` của repo, đúng ADR-3.
- **PR từ fork**: CI của GitHub cho token chỉ đọc và không có secret (Phụ lục A), tức là không có cả khóa API của model, nên bot không chạy trong CI cho fork. Maintainer chạy nấc 0 (`pikawatch review <link PR>`, ra nháp) hoặc nấc 2 (webhook trên máy chủ riêng). Không dùng sự kiện chạy với quyền repo gốc trên code của fork.
- **Forge thứ hai**: mirror sang GitLab demo, `.gitlab-ci.yml` chạy cùng image để dogfood adapter GitLab.
- **Số đo dogfood**: tỉ lệ comment được sửa theo, tỉ lệ comment bị đóng không sửa, số comment trùng. Đây là nguồn trace thật đầu tiên cho Tầng 1.
