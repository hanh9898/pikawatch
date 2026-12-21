# ADR-29. Verify bằng lệnh chạy trong sandbox; output do shell ghi là nguồn bằng chứng (hanh chốt 21/12/2026)

*Bổ sung [ADR-23](0023-evidence-rule-scope.md) và [ADR-28](0028-steward-author-filter.md). Không thay ADR nào.*

- *Context*:
  - Engine của Pikawatch là coding agent, có tool chạy lệnh trong worktree. PR-Agent không có lợi thế này. Code PR-Agent 0.51.0 từ PyPI, đọc 21/12/2026:
    - Không chạy code của repo. Trong luồng review, process con duy nhất là `git clone --depth 1` (`pr_agent/git_providers/git_provider.py`).
    - Chỉ đọc artifact CI có sẵn. Bằng chứng từ artifact được đánh dấu `quoted` nếu đoạn quote có trong artifact (`pr_agent/algo/output_models.py`).
    - Suggestion chỉ được kiểm vị trí neo khớp với code (`validate_suggestion` trong `pr_agent/algo/suggestion_checks.py`), không chạy test.
  - Evidence rule hiện chỉ nhận quote từ diff hoặc file ở head. Engine có thể viết "test này fail" mà không có gì để kiểm.
  - Output do engine tự chạy lệnh thì không kiểm được: engine nằm ngoài vùng tin.
  - Chạy code của MR là rủi ro: test hay script build có thể là mã độc.
- *Decision*:
  - Config của repo, đọc từ default branch, có `verify.commands`: danh sách lệnh có tên. Mặc định rỗng, tức là không chạy gì.
  - Shell chạy các lệnh này trên head của MR, trước khi dispatch job review. Lệnh chạy trong một sandbox profile riêng: không secret, không token forge, mạng theo profile và mặc định không có mạng. Operator thêm host (ví dụ package registry) nếu lệnh cần.
  - Shell giữ output (exit code, stdout, stderr, đã che secret) ngoài tầm với của engine. Output được đưa vào job review như một đầu vào.
  - Evidence rule nhận thêm một nguồn: quote có trong output của một lệnh verify mà shell đã ghi. Khi quote lấy từ nguồn này, comment hiện tên lệnh.
  - Engine vẫn tự chạy lệnh trong sandbox của nó để suy luận. Output đó không là bằng chứng.
  - Steward: trước khi Patch thành suggestion hoặc được apply, shell apply Patch lên một bản sao worktree và chạy lại `verify.commands`. Lệnh nào xanh trước Patch mà đỏ sau Patch thì Patch bị bỏ. Không có `verify.commands` thì Patch kèm một dòng "chưa chạy test".
  - Chỉ chạy lệnh verify khi `authorCanPush` đúng: tác giả có quyền push và MR không từ fork. Cùng bộ lọc với Steward ([ADR-28](0028-steward-author-filter.md)). MR khác vẫn được review, không chạy lệnh.
  - Core không chạy lệnh. Core chỉ có thêm một nguồn để so quote.
- *Evidence*: code PR-Agent ở trên. Chi phí thời gian của lệnh verify chưa đo.
- *Consequences*:
  - Schema của Finding tăng phiên bản khi có code ([ADR-19](0019-wider-finding-freeze-before-1-0.md)).
  - Patch vẫn nằm ngoài evidence rule ([ADR-28](0028-steward-author-filter.md)). Lệnh verify chỉ chặn Patch làm đỏ lệnh đang xanh. Nó không chứng minh Patch đúng.
  - Ai push được nhánh thì đổi được việc lệnh làm (ví dụ sửa script test). Điều này chấp nhận được vì người đó đã được tin như với CI của repo.
  - Tier 0 có ca:
    - Lệnh verify không chạy trên MR từ fork, hay MR của tác giả không có quyền push.
    - Finding quote output do engine tự chạy thì không được đăng.
    - Patch làm đỏ một lệnh đang xanh thì không thành suggestion.
