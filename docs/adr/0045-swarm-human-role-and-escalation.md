# ADR-45. Chỗ đứng của con người trong swarm: file cổng cần owner, danh tính riêng cho agent, escalation, circuit breaker, tài liệu cho agent (hanh chốt 21/12/2026)

*Sửa [ADR-44](0044-autonomous-repo-process.md) ở một chỗ: PR chạm file cổng cần owner duyệt. Phần còn lại của ADR-44 giữ nguyên. Đổi bất biến I14 trong [macro.md](../strategy/macro.md#bất-biến-kiểm-được).*

- *Context*:
  - ADR-44 cho swarm tự merge mọi thứ khi các cổng máy xanh, kể cả PR sửa chính các cổng đó.
  - Chủ dự án yêu cầu tra cách các AI lab và dự án OSS lớn chạy agent, rồi duyệt từng điểm.
  - Nguồn đã mở và đọc (21/12/2026):
    - Anthropic, "Building a C compiler with a team of parallel Claudes": 16 agent chạy song song, nhận việc bằng file trong `current_tasks/`, test là trọng tài. Có lần agent lách bằng cách gọi GCC.
    - Anthropic, "Effective harnesses for long-running agents": danh sách tính năng dạng JSON, agent chỉ lật trường `passes`, "It is unacceptable to remove or edit tests". Model ít ghi đè JSON hơn Markdown.
    - Anthropic, "Measuring AI agent autonomy in practice": giám sát hiệu quả không cần duyệt từng hành động, mà cần đứng ở chỗ can thiệp được khi cần.
    - Tài liệu Claude Code, best practices: luật quan trọng nên thành hook hoặc check máy, vì prompt thì agent có thể bỏ qua. Ngưỡng của auto mode: hỏi người sau 3 lần bị chặn liên tiếp.
    - Claude Code Action, `docs/security.md`: luật đọc từ nhánh base; khuyên không dùng personal access token.
    - GitHub Agentic Workflows (gh-aw): file chỉ dẫn của agent, `.github/` và `CONTRIBUTING.md` là file được bảo vệ, mặc định cần người duyệt. Merge vào default branch luôn bị từ chối.
    - GitHub Copilot coding agent: agent không tự approve hay merge; người yêu cầu PR không được tự approve PR đó.
    - Gas Town (Steve Yegge), `docs/design/escalation.md`: loại `decision` và `emergency`, escalation không ai nhận thì tự nâng mức.
    - Rust, `rust-forge/src/policies/llm-usage.md`: review của LLM chỉ để tham khảo, không đủ để merge. Có circuit breaker: hơn nửa số PR merge trong 6 tuần do LLM viết thì ngừng merge PR loại đó ít nhất 10 ngày.
    - LLVM, Node.js, NumPy, matplotlib, rust-analyzer, Ghostty: cấm agent tự mở PR. QEMU cho ngoại lệ "official project agents" do maintainer quyết.
    - GitHub docs, rulesets: được đặt 0 lượt duyệt chung mà vẫn bắt code owner duyệt PR chạm file của họ (`required_approving_review_count` tối thiểu 0).
    - GitHub docs, `GITHUB_TOKEN`: sự kiện do token này tạo không chạy workflow mới; PR do nó mở thì workflow chờ người bấm duyệt.
  - Đọc qua bản sao của bên thứ ba, chưa đối chiếu bản gốc: OpenAI "Harness engineering" (AGENTS.md khoảng 100 dòng làm bản đồ, `docs/` là system of record, thư mục exec-plans, agent dọn rác định kỳ); Cursor "Scaling long-running autonomous coding".
  - Chưa kiểm được: bài StrongDM về software factory và bộ kịch bản holdout.
  - Đo trên repo: PR #3 do tài khoản `hanh9898` mở. Agent đang dùng chính danh tính của chủ dự án.
- *Decision*:
  - **File cổng cần owner duyệt.**
    - File cổng: `.github/` (workflow, `CODEOWNERS`, `swarm.json`), `scripts/`, `AGENTS.md`, `CLAUDE.md`. `CODEOWNERS` chỉ liệt kê các file này.
    - Ruleset của default branch bật "Require review from Code Owners" với 0 lượt duyệt chung. PR không chạm file cổng vẫn tự merge.
    - File ý định (`docs/strategy/macro.md`, `docs/adr/`, `CONTRIBUTING.md`) giữ như ADR-44: merge khi `review` và `cross-engine` cùng `pass`.
  - **Danh tính riêng cho agent.**
    - Agent của swarm push và mở PR bằng một GitHub App của chủ dự án, không bằng tài khoản `hanh9898`.
    - Lý do: GitHub không cho người mở PR tự approve PR đó. Nếu agent dùng tài khoản owner, mọi bước "owner duyệt" đều vô nghĩa.
    - Session chạy bằng tài khoản owner được tính là việc owner tự làm. PR của nó chạm file cổng thì owner merge bằng quyền admin.
    - Claude Code Action từ chối actor là bot, trừ khi tên bot có trong `allowed_bots`. `claude-review` đọc danh sách này từ variable `SWARM_BOT_LOGINS`. Để trống thì không bot nào được, nên check đỏ (fail closed). Không bao giờ dùng `*`.
  - **Escalation** là một GitHub issue có nhãn `escalation` và một nhãn mức độ, giao cho owner:

    | Loại | Khi nào | Mức đầu | Ai mở |
    |---|---|---|---|
    | `emergency` | Dấu hiệu prompt injection, hoặc PR cố nới một cổng | `severity:critical` | Job `escalate` của `claude-review`, theo verdict |
    | `decision` | Đổi mục có mã mà có nhiều hướng hợp lệ | `severity:high` | Job `escalate`, theo verdict; hoặc agent tự mở |
    | `blocked` | Cùng một PR bị `review` chặn liên tiếp `escalation.maxConsecutiveBlocks` lần (mục tiêu: 3, theo ngưỡng của auto mode) | `severity:medium` | Job `escalate`, đếm các run trước |

    - Review agent không có quyền ghi issue. Nó chỉ trả trường `escalation` trong verdict; một job shell riêng mở issue.
    - Workflow `escalation` chạy mỗi giờ. Issue không có nhãn `ack` sau `escalation.reraiseAfterHours` giờ (mục tiêu: 24) thì nâng một mức: medium lên high, high lên critical.
    - Còn issue `severity:critical` mở thì `docs-check` đỏ, nên mọi merge dừng lại. Owner đóng issue để chạy lại.
    - Workflow `pause-sync` chạy lại `docs-check` trên mọi PR đang mở mỗi khi trạng thái tạm dừng có thể đổi: khi issue escalation được gắn nhãn, bỏ nhãn, đóng hay mở lại, và khi job `escalate` hoặc workflow `escalation` đặt mức critical. Nhờ vậy, kết quả xanh cũ trên một commit không đổi không dùng để merge được. Run đang chạy thì `pause-sync` chờ nó xong rồi mới chạy lại.
    - Giới hạn: GitHub không cho chạy lại run cũ hơn 30 ngày. PR có run như vậy giữ kết quả cũ cho tới lần push sau, hoặc tới khi được cập nhật theo base. Luật "nhánh phải cập nhật theo base" thu hẹp lỗ này, nhưng không bịt hết.
  - **Circuit breaker tự động.**
    - `docs-check` đếm commit có tiêu đề `Revert "` trong `breaker.window` merge gần nhất của default branch (mục tiêu: 20).
    - Đạt `breaker.maxReverts` (mục tiêu: 3) thì mọi PR đỏ, trừ PR chỉ gồm revert.
    - Owner mở lại bằng cách ghi SHA vào `breaker.resetAfter` trong `.github/swarm.json`. Đây là file cổng, nên chỉ owner duyệt được.
    - PR chỉ đổi đúng trường `breaker.resetAfter` thì qua được breaker đang mở. Đổi bất kỳ trường nào khác thì không. Giá trị mới phải khác giá trị cũ, là SHA dài ít nhất 7 ký tự của một commit trên default branch, và khi tính lại với giá trị đó thì breaker phải đóng.
    - Các ngưỡng nằm trong `.github/swarm.json`, đọc từ default branch.
  - **Tài liệu cho agent.**
    - `AGENTS.md` là bản đồ ngắn, chỉ tới `docs/`. `docs-check` chặn khi nó dài quá `agentsMaxLines` (mục tiêu: 120). Macro check vẫn nằm trong `AGENTS.md`, vì review agent đọc nó.
    - Việc nhiều bước có kế hoạch trong `docs/plans/active/<tên>/`: `README.md` (mục tiêu, nhật ký quyết định) và `steps.json`. Xong thì chuyển sang `docs/plans/completed/`. Xem [docs/plans/README.md](../plans/README.md).
    - `steps.json` chỉ được lật `done` từ `false` sang `true` và thêm bước mới. `docs-check` chặn việc xóa bước, sửa chữ của bước, hay mở lại bước đã xong. Kế hoạch trong `completed/` phải xong hết.
    - Workflow `gardener` chạy mỗi tuần, đọc default branch, tìm chỗ lệch hướng và tài liệu cũ. Nó ghi kết quả vào một issue nhãn `gardening`. Agent chỉ đọc; một job shell mở issue.
  - **Phối hợp bằng GitHub issue.**
    - Mỗi việc là một issue. Agent nhận việc bằng cách tự assign, hoặc gắn nhãn `claimed` khi chưa có App.
    - Một PR cho một issue, mô tả có `Closes #n`. Trạng thái nằm trên forge, không có state ẩn (I12).
  - **Giữ nguyên**:
    - trailer `Co-Authored-By` cộng trailer session;
    - chưa có bộ ca kiểm holdout. Chờ tới khi có code và test thật.
- *Evidence*: các nguồn ở trên. Chưa đo tỉ lệ revert, số escalation, hay số lần hai engine bất đồng. Các con số trong `swarm.json` là mục tiêu, sẽ chỉnh theo số đo sau khi bật.
- *Consequences*:
  - Swarm không tự nới được cổng của mình. Đổi cổng cần owner, đúng với cách GitHub, LLVM và QEMU làm.
  - Owner nhận việc ở bốn chỗ: PR chạm file cổng, issue escalation, mở lại circuit breaker, và PR từ fork.
  - Còn lệch với Rust: review của LLM vẫn đủ để merge file ý định. Đây là lựa chọn có chủ đích của chủ dự án.
  - Escalation không ai nhận cuối cùng sẽ dừng cả swarm. Đây là chủ ý: dừng an toàn hơn chạy tiếp mà không ai nhìn.
  - Issue do `GITHUB_TOKEN` mở không chạy workflow nào. Swarm nhận các issue này khi nó tự quét danh sách issue.
  - Rủi ro còn lại: workflow chạy trên `pull_request` dùng file workflow của chính PR. Ai push được nhánh trong repo, kể cả App của swarm, có thể sửa workflow trong PR để đọc secret, trước khi có ai duyệt. CODEOWNERS chỉ chặn việc merge, không chặn việc chạy. Giảm rủi ro: chỉ App của swarm và owner có quyền ghi; secret là khóa có hạn mức chi phí. Hướng sửa sau này: chuyển các job cần secret sang `pull_request_target`, để file workflow luôn lấy từ default branch.
- *Rollback*:
  - Tắt duyệt file cổng: tắt "Require review from Code Owners" trong ruleset.
  - Tắt escalation và gardener: disable workflow `escalation` và `gardener` trong tab Actions. Bỏ trường `escalation` khỏi verdict bằng một PR.
  - Tắt circuit breaker: đặt `breaker.maxReverts` thành `0` trong `.github/swarm.json`.
  - Tắt tạm dừng theo escalation: đóng mọi issue `severity:critical`, hoặc bỏ `--pause-check` khỏi `docs-check.yml`.
  - Dấu hiệu cần quay lui: swarm dừng vì escalation sai nhiều hơn vì escalation đúng; circuit breaker mở mà không có lỗi thật.
