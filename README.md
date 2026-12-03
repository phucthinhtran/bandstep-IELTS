# Bandstep IELTS

Bandstep là website luyện thi IELTS cá nhân với thư viện đề, bài luyện bốn kỹ năng, tài khoản học viên và lịch lớp trực tuyến.

## Chạy sau khi tải từ GitHub

1. Dùng Git để clone hoặc chọn **Code → Download ZIP** rồi giải nén.
2. Mở PowerShell trong thư mục có `package.json`.
3. Dùng Node.js 24.7.0 trở lên và chạy lệnh sau.

```powershell
npm run dev
```

Trên Windows, lệnh này mở trình duyệt tại [Bandstep trên máy](http://127.0.0.1:4173/). Bạn cũng có thể dùng `npm start` và tự mở địa chỉ này. Nhấn **Ctrl+C** để dừng máy chủ. Dự án dùng các mô-đun có sẵn của Node.js nên có thể chạy ngay sau khi tải.

Nếu cổng 4173 đang được một bản Bandstep khác sử dụng, có thể chạy bản tải về trên cổng 4174.

```powershell
$env:BANDSTEP_PORT = "4174"
npm run dev
```

Mỗi bản tạo cơ sở dữ liệu SQLite trong `.bandstep-data/` khi khởi động. Tài khoản của một bản nằm trong cơ sở dữ liệu của bản đó.

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `public/` | HTML, CSS, JavaScript giao diện và tài nguyên ảnh, âm thanh, font. |
| `src/` | Mô-đun máy chủ cho tài khoản, lớp học và đăng nhập mạng xã hội. |
| `serve.mjs` | Máy chủ Node.js và điểm khởi động. |
| `tests/` | Kiểm thử tài khoản, SQLite và lớp học. |

Chạy `npm test` để kiểm thử với cơ sở dữ liệu tạm. Xem [ROADMAP.md](ROADMAP.md) để biết cách quản lý khởi động cùng Windows và những phần đang phát triển.
