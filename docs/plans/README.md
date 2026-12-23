# Kế hoạch cho việc nhiều bước

Agent không nhớ gì giữa các session. Việc nào cần nhiều PR thì ghi kế hoạch vào đây, để agent sau đọc tiếp ([CONTRIBUTING.md](../../CONTRIBUTING.md#plans-and-drift)).

## Cấu trúc

- `active/<tên>/`: kế hoạch đang làm.
- `completed/<tên>/`: kế hoạch đã xong. Chuyển cả thư mục sang đây khi mọi bước xong.

Mỗi thư mục có hai file:

- `README.md`: mục tiêu, các mã macro mà kế hoạch phục vụ, issue liên quan, và nhật ký quyết định.
- `steps.json`: danh sách bước.

```json
{
  "steps": [
    { "id": "s1", "text": "Viết ADR cho thay đổi", "done": false },
    { "id": "s2", "text": "Cập nhật macro.md và CHANGELOG.md", "done": false }
  ]
}
```

## Luật cho `steps.json`

`docs-check` kiểm các luật này:

- Chỉ được đổi `done` từ `false` sang `true`.
- Được thêm bước mới.
- Không được xóa bước, sửa chữ của bước, hay mở lại bước đã xong.
- Kế hoạch trong `completed/` phải có mọi bước `done: true`.

Muốn đổi một bước thì thêm bước mới, và ghi lý do vào nhật ký quyết định trong `README.md`. Dùng JSON vì model ít ghi đè JSON hơn Markdown (Anthropic, "Effective harnesses for long-running agents").

## Nhật ký quyết định

Mỗi dòng gồm: ngày, quyết định, lý do, và link tới issue hoặc PR. Quyết định đổi mục có mã vẫn cần ADR mới; nhật ký chỉ trỏ tới ADR đó.
