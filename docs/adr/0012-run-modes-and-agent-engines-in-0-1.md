# ADR-12. Bốn chế độ chạy, coding agent làm engine, hai loại credential đều có ở 0.1 (hanh chốt 21/12/2026)

*Thay thứ tự "chạy cục bộ trước, mở lên webhook sau" ngầm trong `macro.md` bản 18/12/2026. Không thay ADR nào trước đó.*

- *Bối cảnh*:
  - Phỏng vấn người dùng đầu tiên (21/12/2026). Lý do bỏ các công cụ đã thử (PR-Agent, Claude Code Action, CodeRabbit): cần quyền Admin hoặc cài app; không cắm được engine của mình; bị áp nhãn AI. Comment nhiễu, trùng hay lỗi thời không phải lý do.
  - Engine người dùng có: Claude Code theo thuê bao công ty cấp, pi, omp. Credential gồm API key và OAuth của thuê bao.
  - Người dùng cần cả bốn chế độ chạy từ đầu và không chọn một chế độ trước.
- *Quyết định*:
  - 0.1 có bốn chế độ chạy: `local` (gọi tay trên máy), `watch` (chạy nền trên máy, theo dõi MR được giao), `ci`, `webhook`.
  - Engine mặc định là coding agent chạy trong worktree, không phải một lượt gọi API trên diff.
  - Credential của engine có hai loại: API key và OAuth thuê bao. Cả hai do vỏ chọn, lõi không biết.
  - Ma trận forge × engine × chế độ chạy × loại credential là hợp đồng kiểm chứng của 0.1: mỗi ô có ca phát lại ở Tầng 0.
- *Bằng chứng*: chưa có. Kích thước ma trận và số ca sẽ ghi khi dựng bộ phát lại.
- *Hệ quả*:
  - Comment sạch (không trùng, không lỗi thời) vẫn là bất biến của lõi, vì `watch`, `ci` và `webhook` tự chạy lặp. Nó không còn là điểm khác biệt chính.
  - OAuth thuê bao trong `ci` và `webhook` có thể vướng điều khoản của hãng [chưa tra]. Cho tới khi tra xong, mẫu `ci` và `webhook` mặc định dùng API key; OAuth chỉ khuyến nghị cho `local` và `watch`.
  - Giới hạn của dự án chuyển từ công sức viết sang kiểm chứng ma trận và bảo trì API của forge và engine.
