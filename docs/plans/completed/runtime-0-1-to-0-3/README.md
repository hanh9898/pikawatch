# Pikawatch 0.1 → 0.3 trong repo `pikawatch-runtime`

## Mục tiêu

Hoàn thiện Pikawatch tới hết milestone 0.3: 58 tính năng của bảng 60 trong [macro.md](../../../strategy/macro.md) (trừ #13 và #39) có code và test trong repo [hanh9898/pikawatch-runtime](https://github.com/hanh9898/pikawatch-runtime). Sandbox chặn engine khỏi token và mạng tới forge. Có số đo eval thật cho Pi và Claude Code, và ca end-to-end thật trên GitHub và `git.hblab.vn`.

Plan này không đóng milestone nào: adoption gate 1, baseline Steward và so sánh với PR-Agent cần người dùng thật. Mọi tính năng ở stage `experimental` khi plan xong.

Mã macro plan phục vụ: P3, P6, I9, I13.

## Nhật ký quyết định

- Code nằm ở repo riêng `hanh9898/pikawatch-runtime`, theo câu trả lời `2` của chủ dự án ở issue #5 (2026-12-21T19:31:45Z). Repo này giữ strategy, ADR và plan.
- Mọi bot được review (`SWARM_BOT_LOGINS=*`); không còn dùng Devin.
- ADR chỉ giữ hướng sản phẩm; cách code, test, công cụ và quy trình repo nằm ở `AGENTS.md` và `CONTRIBUTING.md` của hai repo.

## Bước

Xem [steps.json](steps.json). `p1` đến `p9` tương ứng các mục 1–9 của plan.

## Trạng thái cuối

Cả chín bước đã xong: code 0.1–0.3 ở `hanh9898/pikawatch-runtime`, eval giả 30 ca, eval Claude Code 30 ca (FP 20,0%, noise 22,9%, 0 comment trên diff sạch, bắt 16/16 lỗi trong hunk và 4/8 lỗi ngoài hunk), ca end-to-end thật trên GitHub và `git.hblab.vn`, tài liệu tham chiếu chuyển sang repo code.

Milestone 0.1–0.3 vẫn mở. Còn thiếu: adoption gate 1 (20 MR thật liên tiếp), baseline Steward, so sánh với PR-Agent, eval Pi (Fireworks trả 429 `usage_limit_reached`, hạn mức tháng đặt lại 2026-12-29), injection trên engine thật, và secret `CLAUDE_CODE_OAUTH_TOKEN` / `SECOND_ENGINE_API_KEY` cho repo code để `review` và `cross-engine` chạy được.
