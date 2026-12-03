# Đăng nhập Google, Facebook và WeChat trên Bandstep

Mỗi nhà cung cấp yêu cầu ứng dụng đăng nhập do bạn quản lý. Đăng nhập cần có kết nối Internet. Lần đầu xác thực thành công, Bandstep tạo một tài khoản học viên trên máy. Các lần đăng nhập sau bằng cùng tài khoản của nhà cung cấp sẽ mở lại hồ sơ đó. Tài khoản đăng ký bằng email hoặc số điện thoại vẫn dùng thông tin đăng nhập hiện tại.

## Cấu hình trên máy

Tạo tệp `.bandstep-data/social-login.env` trong thư mục website. Nếu bạn đã đặt `BANDSTEP_DATA_DIR`, tạo tệp trong thư mục dữ liệu đó. Chỉ điền các biến của dịch vụ bạn muốn bật. Lưu mã bí mật trong tệp này và giữ tệp trên máy.

```dotenv
# Google
BANDSTEP_GOOGLE_CLIENT_ID=
BANDSTEP_GOOGLE_CLIENT_SECRET=

# Facebook
BANDSTEP_FACEBOOK_APP_ID=
BANDSTEP_FACEBOOK_APP_SECRET=

# WeChat
BANDSTEP_WECHAT_APP_ID=
BANDSTEP_WECHAT_APP_SECRET=

# Địa chỉ HTTPS của Bandstep khi bạn đã cấu hình máy chủ trung gian
# BANDSTEP_HTTPS_ORIGIN=https://bandstep.example.com
```

Sau khi lưu, khởi động lại Bandstep bằng `Mo-Bandstep.cmd`. Mở website bằng đúng địa chỉ đã khai báo với nhà cung cấp rồi chọn nút tương ứng trên trang Đăng nhập hoặc Đăng ký.

## Địa chỉ quay về theo nhà cung cấp

- **Google.** Tạo OAuth client loại **Web application**. Thêm `http://127.0.0.1:4173/api/auth/social/google/callback` vào **Authorized redirect URIs** để dùng địa chỉ mà tệp khởi động mở mặc định. Nếu dùng `http://localhost:4173` hoặc cổng khác, đăng ký địa chỉ quay về tương ứng. Google có chế độ **Personal** dành cho ứng dụng chỉ chủ tài khoản sử dụng. [Hướng dẫn OAuth của Google](https://developers.google.com/identity/protocols/oauth2/web-server) · [Chế độ Personal](https://support.google.com/cloud/answer/15544987?hl=en)
- **Facebook.** Thêm địa chỉ dạng `https://bandstep.example.com/api/auth/social/facebook/callback` vào **Valid OAuth Redirect URIs** của Facebook Login. Khi ứng dụng Meta ở chế độ phát triển, dùng tài khoản có vai trò phù hợp trong ứng dụng. [Hướng dẫn đăng nhập của Meta](https://developers.facebook.com/documentation/facebook-login/guides/advanced/manual-flow) · [Yêu cầu HTTPS và chế độ phát triển](https://developers.facebook.com/docs/facebook-login/changelog/)
- **WeChat.** Dùng AppID và AppSecret của ứng dụng website được duyệt trên WeChat Open Platform. Đăng ký tên miền quay về của Bandstep trong WeChat. Ví dụ, với tên miền `bandstep.example.com`, Bandstep dùng địa chỉ `https://bandstep.example.com/api/auth/social/wechat/callback`. Khi bấm nút, trình duyệt mở trang QR để xác nhận bằng ứng dụng WeChat. [WeChat Open Platform](https://open.weixin.qq.com/)

Với Facebook và WeChat, thay `bandstep.example.com` bằng tên miền HTTPS của bạn. Máy chủ trung gian cần xử lý HTTPS và chuyển yêu cầu về Bandstep ở `127.0.0.1:4173` với nguyên tiêu đề `Host` của tên miền. Đặt `BANDSTEP_HTTPS_ORIGIN` bằng địa chỉ HTTPS đó, gồm cổng nếu có và bỏ phần đường dẫn. Cấu hình này cần một máy chủ trung gian do bạn thiết lập. Bandstep vẫn lắng nghe trên máy cục bộ.
