# Lộ trình Bandstep IELTS

## Tài khoản trên máy

- [x] Đăng ký bằng họ và tên, email hoặc số điện thoại, mật khẩu, xác nhận mật khẩu và điều khoản sử dụng. Tài khoản mới có quyền Học viên và có thể đăng nhập ngay. Email hoặc số điện thoại được lưu với trạng thái chưa xác minh.
- [x] Kiểm tra dữ liệu ở biểu mẫu và máy chủ. SQLite chống trùng định danh đã chuẩn hóa, lưu ID, ngày tạo, ngày cập nhật và thời điểm đồng ý điều khoản.
- [x] Đăng nhập bằng mật khẩu, tùy chọn **Ghi nhớ đăng nhập**, duy trì phiên khi tải lại và đăng xuất về trang chủ. Phiên có hạn 12 giờ nếu dùng cookie của phiên trình duyệt, hoặc tối đa 7 ngày nếu chọn ghi nhớ.
- [x] Hiển thị tên, avatar mặc định, hồ sơ, lịch sử làm bài, lớp đã ghi danh hoặc đang phụ trách và cài đặt tài khoản. Đổi mật khẩu cần mật khẩu hiện tại. Khi đổi thành công, các phiên cũ bị hủy.
- [x] Hỗ trợ vai trò Học viên, Giáo viên và Quản trị viên. Tài khoản cũ giữ vai trò đã có. Chủ máy quản lý vai trò bằng dòng lệnh. Chức năng giảng dạy hiện tại tiếp tục dùng quyền Giáo viên.
- [ ] Dữ liệu đề thi đã lưu, ghi danh khóa học và giao diện quản trị thực tế. Dashboard học viên hiện minh họa các luồng tương ứng với dữ liệu mẫu.

Biểu mẫu dùng JavaScript, API chạy trên Node.js 24.7 trở lên và lưu tài khoản trong SQLite tại `.bandstep-data/bandstep.sqlite` theo mặc định. Mật khẩu mới dùng Argon2id. Mật khẩu của tài khoản cũ được nâng cấp sau lần đăng nhập thành công. Lịch sử bài làm tiếp tục lưu trong trình duyệt theo hồ sơ. Khôi phục mật khẩu bằng email hoặc số điện thoại chưa xác minh không được cung cấp. Đăng nhập mạng xã hội có cấu hình riêng. [Tài liệu Argon2 của Node.js](https://nodejs.org/docs/latest-v24.x/api/crypto.html#cryptoargon2algorithm-parameters-callback) · [Hướng dẫn đăng nhập mạng xã hội](./DANG-NHAP-MANG-XA-HOI.md)

## Dashboard học viên

- [x] Tổng quan, hồ sơ và avatar, mục tiêu IELTS, điểm từng kỹ năng và biểu đồ lọc theo kỹ năng hoặc thời gian.
- [x] Lịch sử làm bài, đề thi đã lưu, lớp học, khóa học và cài đặt với bộ lọc, nút thao tác và hộp thoại.
- [x] Chỉnh sửa hồ sơ, đổi ảnh, cập nhật mục tiêu, bỏ lưu đề, hoàn thành bài học, lưu tùy chọn và mô phỏng đổi mật khẩu hoặc đăng xuất ngay trong trình duyệt.
- [ ] Kết nối dữ liệu học viên thực tế với dashboard.

Mở [Dashboard học viên](http://127.0.0.1:4173/#hoc-vien) hoặc chọn mục này trong menu ảnh đại diện. Lời chào, họ tên và chữ viết tắt trên ảnh đại diện mặc định lấy từ tài khoản đang đăng nhập. Dữ liệu mẫu nằm ở `student-dashboard-data.js`. Thao tác mẫu giữ trong bộ nhớ khi chuyển mục và trở về dữ liệu ban đầu khi tải lại trang hoặc chọn đăng xuất mẫu. Luồng đổi mật khẩu mẫu dùng dữ liệu thử. Các trang lịch sử, lớp đã ghi danh và cài đặt tài khoản thật vẫn có liên kết riêng.

## Thư viện đề thi IELTS

- [x] Danh mục bộ đề theo năm hoặc tập, bìa Bandstep và lưới thẻ đề thích ứng với độ rộng màn hình.
- [x] Tìm kiếm theo từ khóa, lọc đồng thời theo Academic hoặc General Training và kỹ năng, sắp xếp và phân trang trên trình duyệt.
- [x] Danh mục mẫu nằm trong `window.bandstepLibraryCollections` tại `data.js`. Các liên kết `#bo-de/<bộ đề>/<mục>` mở thông tin minh họa. Bài luyện Bandstep có sẵn tiếp tục dùng đường dẫn riêng.
- [ ] Bổ sung nội dung bộ đề, đáp án và dữ liệu danh mục thực tế trong giai đoạn sau.

Chọn **Thư viện** trên thanh điều hướng hoặc mở [Thư viện đề thi IELTS](http://127.0.0.1:4173/#thu-vien).

## Lớp học trực tuyến

- [x] Lịch lớp mẫu theo kỹ năng với ba phần nổi bật, sắp diễn ra và đã kết thúc. Thẻ và trang chi tiết hiển thị trạng thái, lịch giờ Việt Nam, thời lượng, giảng viên và chủ đề.
- [x] Nút Xem toàn bộ và hộp thoại đăng ký, hủy đăng ký, vào phòng và rời phòng mô phỏng. Lựa chọn mẫu được giữ đến khi tải lại trang. Dữ liệu danh mục nằm trong `window.bandstepLiveLessonSamples` tại `data.js`.
- [x] Dùng các liên kết sẵn có trên Header và trang chủ. Lịch lớp thật vẫn truy cập qua mục **Lịch lớp trên máy**.
- [ ] Bổ sung bản ghi, lịch thực tế và tích hợp phát trực tuyến nếu mở rộng sau này.

Mở [lịch lớp trực tuyến](http://127.0.0.1:4173/#lop-truc-tuyen) hoặc [lịch lớp trên máy](http://127.0.0.1:4173/#lop-truc-tuyen/lich-tren-may).

## Dịch vụ, giáo viên và tư vấn trên trang chủ

- [x] Sáu thẻ dịch vụ có route `#dich-vu/<slug>` riêng, dùng chung bố cục trang thông tin. Trang cho các dịch vụ đang chuẩn bị ghi rõ trạng thái và cung cấp lối sang tính năng hiện có.
- [x] Băng chuyền chín giảng viên sử dụng ảnh và hồ sơ tham khảo từ IELTS Online Tests, có nút trước/sau, kéo ngang và phím mũi tên. Dữ liệu công bố của từng giảng viên nằm ở `window.bandstepReferenceTutors` trong `data.js`.
- [x] Biểu mẫu tư vấn có danh sách vai trò, thông tin liên hệ, mã quốc gia, đếm từ, xác thực từng trường và vùng dành cho CAPTCHA. Địa chỉ, giờ làm việc và các kênh xã hội cấu hình tại `window.bandstepContactConfig` trong `data.js`.
- [x] Bốn lối tắt Thư viện, Liên hệ, Quay về đầu trang và Zalo Chat. Zalo hiển thị hộp thoại trong khi chờ URL chính thức. Lối tắt cố định trên màn hình rộng và nằm cuối nội dung ở màn hình hẹp.
- [x] Chân trang Bandstep có phần giới thiệu, thông tin liên hệ, liên kết chính sách và mạng xã hội. Chân trang và vùng tư vấn dùng chung cấu hình. Khi có liên kết Zalo chính thức, điền vào `bandstepContactConfig.channels.zalo.url` để cả ba nút Zalo mở cùng kênh.
- [ ] Kết nối hồ sơ đội ngũ Bandstep với trang Admin khi có nguồn dữ liệu chính thức. Triển khai gửi yêu cầu tư vấn, CAPTCHA và xác nhận trạng thái sau khi có REST API, cùng thông tin liên hệ và các kênh chính thức của Bandstep.

Mở [dịch vụ](http://127.0.0.1:4173/#dich-vu-ielts), [giáo viên](http://127.0.0.1:4173/#doi-ngu-giao-vien), [biểu mẫu tư vấn](http://127.0.0.1:4173/#contact-card) hoặc [chân trang liên hệ](http://127.0.0.1:4173/#lien-he-bandstep) để kiểm tra.

<details>
<summary>Ảnh minh họa do ImageGen tích hợp tạo</summary>

**Minh họa sáu dịch vụ** lưu tại `assets/reference/bandstep-service-illustrations.png`.

> One landscape sprite/contact sheet (3 columns by 2 rows of equal square tiles, exact boundaries, no separators) of 6 clean original digital spot illustrations for a Vietnamese IELTS study website in a consistent soft dimensional paper and ceramic style. Uncluttered. One object grouping centered per tile, ample padding so the artwork stays in the middle 65% of each tile. TOP LEFT an analog progress dial and pencil, TOP MIDDLE a graduation cap above two stepped book spines, TOP RIGHT a desktop screen with a blue video play symbol and headphones, BOTTOM LEFT a fanned stack of practice workbooks with simple tabs, BOTTOM MIDDLE a small smooth circuit chip with 4 dot nodes, BOTTOM RIGHT a desk calendar with a check mark and a pencil. Styling clean and approachable, navy, bright cyan, offwhite, soft mint. Alternate backgrounds by column: pure white, very pale cyan (#ebfafb), pure white, same in both rows. No lettering or numerals anywhere, no icons for specific companies, no badges, no reference website assets. No people. No tile shading bleeding across boundaries. 3:2 aspect ratio. This is a single sprite graphic.

**Chân dung giáo viên hư cấu** lưu tại `assets/reference/bandstep-demo-tutors.png`.

> A single original landscape contact sheet asset for a mock Vietnamese IELTS classroom website. Three equal-width vertical portrait panels arranged side by side as one clean image with exact one-third borders and no gutters. Each panel is a different fictional adult Vietnamese English teacher. Left a 30-year-old woman in a navy top with dark shoulder-length hair on a dusty teal backdrop. Middle a 34-year-old man in a warm brown overshirt on a pale sand backdrop. Right a 28-year-old woman with glasses in light olive knitwear on a pale periwinkle backdrop. Consistent approachable professional editorial portrait lighting. Center each person's head within their own panel. Entire head, hair, both shoulders, upper torso included, face comfortably inside middle 60 percent of panel width, ample clear headroom. Same subject scale and framing in each panel. No text, no watermarks, no people based on reference images, no brand marks. Landscape 3:2.

</details>

## Kiểm tra trong trình duyệt

1. Truy cập [Bandstep trên máy](http://127.0.0.1:4173/). Nếu chưa bật tự khởi động, chạy `npm run dev` theo [README.md](README.md) hoặc dùng `Mo-Bandstep.cmd`.
2. Chọn **Đăng ký**. Thử tạo một tài khoản bằng email hoặc số điện thoại. Có thể thử một lần bỏ trống họ tên, nhập sai định dạng hoặc nhập hai mật khẩu khác nhau để xem thông báo dưới ô tương ứng. Dùng một tài khoản thử riêng nếu muốn thử cả hai phương thức.
3. Đăng nhập bằng thông tin vừa đăng ký. Sau khi trang chủ mở, kiểm tra tên và avatar đã thay cho hai nút khách. Tải lại trang để xác nhận phiên còn hiệu lực.
4. Mở ảnh đại diện và vào **Hồ sơ cá nhân** để kiểm tra trạng thái chưa xác minh. Mục **Lớp học của tôi** hiển thị các lớp đã ghi danh hoặc đang phụ trách. Bạn có thể đổi mật khẩu của tài khoản thử trong **Cài đặt tài khoản** bằng mật khẩu hiện tại.
5. Chọn **Đăng xuất** trong menu avatar. Kiểm tra trang chủ hiển thị lại **Đăng ký** và **Đăng nhập**. Thử đăng nhập lại với mật khẩu đúng và sai.
6. Để kiểm tra dữ liệu sau khi khởi động lại máy chủ, dùng lệnh `Stop` rồi `Start` bên dưới nếu đang chạy ngầm, sau đó đăng nhập lại bằng tài khoản đã tạo.

## Khởi động cùng Windows

Tác vụ **Bandstep IELTS** trong Task Scheduler chạy sau khi bạn đăng nhập vào tài khoản Windows đã cài tác vụ. Windows Script Host mở tiến trình Bandstep chạy nền dưới quyền của tài khoản đó, kể cả khi máy dùng pin. Sau khi tác vụ được bật, bạn chỉ cần truy cập **127.0.0.1:4173** từ trình duyệt. Bandstep vẫn mở SQLite tại vị trí cũ. Nếu cổng thuộc ứng dụng khác, Bandstep báo xung đột để bạn kiểm tra. [Tài liệu Task Scheduler của Microsoft](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/new-scheduledtasktrigger#logon)

Trong Chrome, dùng dấu trang [Bandstep trên máy](http://127.0.0.1:4173/) hoặc mở thẳng [trang đăng nhập](http://127.0.0.1:4173/#dang-nhap). Nếu bạn vào Đăng nhập hoặc Đăng ký từ bản mở `index.html`, trình duyệt sẽ chuyển đến biểu mẫu trên Bandstep. Bạn có thể lưu địa chỉ này bằng ngôi sao bên thanh địa chỉ và chọn **Thanh dấu trang**. [Hướng dẫn của Chrome](https://support.google.com/chrome/answer/188842?hl=vi)

Nếu tác vụ thoát do lỗi, Windows thử chạy lại tối đa ba lần, cách nhau một phút. [Tài liệu về khởi động lại tác vụ](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/new-scheduledtasksettingsset#-restartcount)

Chỉ mở PowerShell khi cần quản lý chế độ khởi động. Chạy từ thư mục dự án.

```powershell
Set-Location -LiteralPath 'D:\IELTS Online Website'
.\Khoi-dong-Bandstep.ps1 Status
```

| Lệnh | Tác dụng |
| --- | --- |
| `.\Khoi-dong-Bandstep.ps1 Enable` | Bật chế độ tự khởi động và yêu cầu chạy ngay. |
| `.\Khoi-dong-Bandstep.ps1 Stop` | Dừng phiên chạy ngầm hiện tại. Tác vụ vẫn tự chạy khi đăng nhập Windows lần sau. |
| `.\Khoi-dong-Bandstep.ps1 Start` | Chạy ngầm ngay nếu chế độ tự khởi động đang bật. |
| `.\Khoi-dong-Bandstep.ps1 Disable` | Dừng phiên chạy ngầm và tắt lịch tự khởi động. |
| `.\Khoi-dong-Bandstep.ps1 Remove` | Dừng phiên chạy ngầm và gỡ mục **Bandstep IELTS** khỏi Task Scheduler. Tệp dự án, SQLite và dấu trang vẫn dùng được. |

Những lệnh dừng chỉ áp dụng cho phiên chạy do tác vụ quản lý. Nếu Bandstep đang chạy thủ công, đóng cửa sổ của `Mo-Bandstep.cmd` rồi dùng `Start` để chuyển sang chạy ngầm. `Status` hiển thị chế độ chạy và mã tiến trình của đúng bản Bandstep. Khi cần chẩn đoán khởi động, xem `.bandstep-data/autostart-error.log` và `.bandstep-data/autostart-output.log`. Nếu chuyển thư mục dự án, dùng `Remove` tại vị trí cũ rồi `Enable` tại vị trí mới.

## Kiểm thử tự động và quản lý vai trò

Chạy từ thư mục dự án bằng PowerShell. Bộ kiểm thử tạo máy chủ và SQLite riêng trong thư mục tạm, gồm cả trường hợp di chuyển cấu trúc cơ sở dữ liệu cũ.

```powershell
node --test tests/accounts.test.mjs
```

Chủ máy có thể liệt kê ID và vai trò, sau đó đặt quyền cho một ID đã chọn. Khi vai trò đổi, tài khoản đó cần đăng nhập lại.

```powershell
node Quan-ly-vai-tro.mjs list
node Quan-ly-vai-tro.mjs set "ID-tai-khoan" teacher
```

## Tệp đã thay đổi

- Dashboard học viên dùng `student-dashboard-data.js`, `student-dashboard-panels.js`, `student-dashboard.js` và `student-dashboard.css`. Các tệp được nạp từ `index.html`, điều hướng qua `app.js` và menu `reference-header.js`. `serve.mjs` liệt kê bốn tài nguyên tĩnh để máy chủ hiện có phục vụ chúng.
- Chạy nền và quản lý khởi động cùng Windows dùng `Bandstep-Background.js`, `Khoi-dong-Bandstep.ps1` và vòng đời máy chủ trong `serve.mjs`.
- Biểu mẫu, hồ sơ và cài đặt tài khoản gồm `account.js` và `account-register.css`.
- Thanh điều hướng, điều khoản và lớp học gồm `reference-header.js`, `reference-header.css`, `app.js`, `index.html` và `live-classes.js`.
- Máy chủ, lưu trữ và mật khẩu gồm `account-server.mjs`, `account-schema.mjs`, `account-passwords.mjs`, `api-http.mjs` và `serve.mjs`.
- Tệp khởi động và quản lý vai trò gồm `Mo-Bandstep.cmd` và `Quan-ly-vai-tro.mjs`.
- Kiểm thử và tài liệu gồm `tests/accounts.test.mjs` và `ROADMAP.md`.
