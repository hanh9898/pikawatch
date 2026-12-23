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
