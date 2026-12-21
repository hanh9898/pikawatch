# ADR-44. Repo này do swarm agent phát triển, không cần người duyệt: trailer nguồn gốc, cổng máy, auto-merge (hanh chốt 21/12/2026)

*Thay câu "Chủ dự án duyệt PR này" trong [ADR-42](0042-feature-stages-and-rollback.md). Thay phần DCO và thang vai trò của `CONTRIBUTING.md` cho commit do agent viết. Không đổi luật ADR chỉ thêm.*

- *Context*:
  - Chủ dự án muốn swarm agent phát triển repo này mà không cần người tham gia, nhưng vẫn theo đúng intent đã ghi trong các mục có mã của macro.
  - Quy trình vừa thêm trước đó còn cần người ở ba chỗ: chữ ký DCO, chủ dự án duyệt stabilization report, và merge.
  - Nguồn (đọc 21/12/2026):
    - Linux kernel, `Documentation/process/coding-assistants.rst`: "AI agents MUST NOT add Signed-off-by tags. Only humans can legally certify the Developer Certificate of Origin (DCO)."
    - GitHub docs, `managing-github-actions-settings-for-a-repository.md`: repo mới trong tài khoản cá nhân mặc định không cho workflow tạo hay approve pull request. Setting "Allow GitHub Actions to create and approve pull requests" bật được điều này.
    - Claude Code Action, `docs/usage.md`: `--json-schema` trong `claude_args` cho ra output `structured_output` đã kiểm theo schema. Output rỗng khi action bỏ qua run.
    - Pi, `packages/coding-agent/docs/cli.md`: `--print`, `--model`, `--api-key`, `--tools`, `--no-session`. Bản trên npm là 1.10.0.
  - Chủ dự án chọn: trailer nguồn gốc thay DCO; swarm được sửa mục có mã khi hai engine cùng đồng ý; dùng cả 4 cổng máy.
- *Decision*:
  - **Trailer nguồn gốc thay DCO cho commit của agent**:
    - Commit của agent không có `Signed-off-by`. Nó có `Co-Authored-By` ghi tên agent và một trailer session (`Agent-Session:`, hoặc trailer riêng của engine như `Claude-Session:`).
    - Mô tả PR có dòng `Serves:` ghi các mã mà thay đổi phục vụ.
    - `CONTRIBUTING.md` ghi một lần: các agent do chủ dự án chạy làm việc thay chủ dự án.
    - DCO chỉ còn áp cho người ngoài đóng góp.
  - **Bốn cổng máy thay người duyệt**:
    1. `docs-check` (workflow mới, script `scripts/check_docs.py`), kiểm:
       - link và anchor;
       - bảng có số cột đều nhau;
       - ADR từ số 42 trở đi có nhãn Rollback;
       - `CHANGELOG.md` đổi khi tài liệu đổi;
       - mỗi commit có `Signed-off-by` hoặc trailer nguồn gốc;
       - mô tả PR có `Serves:`.

       Workflow chạy bản script ở default branch, nếu có. Vì vậy một PR không tự nới được cổng của chính nó.
    2. `claude-review`: review agent chạy trong session riêng và đọc `AGENTS.md` từ default branch. Nó xuất verdict có cấu trúc: `pass` hoặc `block`. Không phải `pass` thì check đỏ.
    3. `cross-engine`: khi PR chạm file giữ intent (`docs/strategy/macro.md`, `docs/adr/`, `AGENTS.md`, `CONTRIBUTING.md`, `.github/`, `scripts/`), Pi với provider khác Anthropic đọc diff và trả `VERDICT: pass` hoặc `VERDICT: block`. Pi chạy trong thư mục rỗng, chỉ có tool `read`, nên không nạp resource nào từ PR. Thiếu secret `SECOND_ENGINE_API_KEY` hoặc variable `SECOND_ENGINE_MODEL` thì check đỏ (fail closed). PR không chạm các file trên thì job xanh ngay.
    4. **Auto-merge**: PR tự merge khi ba check trên đều xanh và nhánh đã cập nhật theo base. Swarm mở PR ở dạng non-draft và bật auto-merge.
  - Cả ba workflow từ chối PR từ fork, vì PR từ fork không nhận secret. PR từ fork chờ người.
  - **Mục có mã**: swarm được sửa khi `claude-review` và `cross-engine` cùng `pass`. Mỗi lần sửa vẫn cần một ADR mới.
  - **Stabilization report** ([ADR-42](0042-feature-stages-and-rollback.md)) được duyệt bằng chính hai cổng đó, thay cho chủ dự án.
  - `AGENTS.md` thêm ngoại lệ cho `.github/workflows/docs-check.yml`, `.github/workflows/cross-engine.yml` và `scripts/check_docs.py`. Đây là CI và script kiểm, không phải code sản phẩm.
  - **Cài đặt repo mà file không làm được**, chủ dự án làm một lần:
    - bật auto-merge;
    - branch protection cho default branch, với ba required check `docs-check`, `review`, `cross-engine` và luật nhánh phải cập nhật theo base;
    - secret `SECOND_ENGINE_API_KEY` và variable `SECOND_ENGINE_MODEL` (dạng `provider/id` của Pi, provider khác Anthropic).
- *Evidence*: các nguồn ở trên. Chưa đo tỉ lệ hai engine bất đồng, hay tỉ lệ PR merge tự động bị revert. Cả hai được đo từ khi bật.
- *Consequences*:
  - Sau khi cài đặt một lần, người chỉ còn cần ở ba chỗ: PR từ fork, khi một cổng lỗi vì hạ tầng, và khi chủ dự án muốn tự đổi intent.
  - Review agent và engine thứ hai vẫn có thể bị prompt injection từ nội dung PR. Hai điều giảm rủi ro này: luật đọc từ default branch, và hai engine của hai provider phải cùng đồng ý. Không loại bỏ hết được.
  - Intent có thể trôi dần qua nhiều PR nhỏ mà mỗi PR đều qua cổng. Rà lệch hướng ở mỗi mốc 0.x vẫn giữ để bắt việc này.
  - `CONTRIBUTING.md` bỏ thang vai trò cho người. Thang này chỉ còn áp cho người ngoài.
- *Rollback*:
  - Tắt: tắt auto-merge trong settings của repo. PR vẫn qua ba check nhưng chờ người merge.
  - Dấu hiệu cần tắt: số PR merge tự động bị revert; số lần hai engine bất đồng trên cùng PR; lệch hướng mà lần rà ở mốc 0.x tìm thấy.
  - Quay lui: revert PR bằng một PR mới, đi qua cùng các cổng.
