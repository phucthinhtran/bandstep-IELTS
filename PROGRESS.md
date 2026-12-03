# Tiến độ sửa trang chủ Bandstep

## Đã hoàn thành

- Đối chiếu mã nguồn khi tiếp tục phiên làm việc. Đã tái hiện lỗi trên trình duyệt và xác định 10 ảnh Tin tức thiếu nguồn tải. CSS cũ kéo tiêu đề đánh giá học viên lên bằng `top` âm; bản sửa đưa tiêu đề về luồng nội dung đã có trong `reference-home.css`.
- Điền đủ nguồn cho 10 ảnh Tin tức bằng ảnh minh họa và biểu tượng có sẵn trong dự án. Giữ tải ảnh lười và thêm xử lý ảnh dự phòng trong phạm vi trang chủ. Cập nhật những chỗ trang chủ tự giới thiệu thành Bandstep và giữ tên nguồn của các bài viết, đối tác.
- Kiểm tra cú pháp và đối chiếu 136 ảnh trang chủ với tệp cục bộ. Trình duyệt ghi nhận đủ 10 ảnh Tin tức tải khi cuộn, Console không có lỗi. Đã đo ba kích thước và xác nhận tiêu đề đánh giá nằm trong section của nó, bên dưới nút lịch lớp, cùng chiều rộng nội dung khớp khung trang.
- Rà thêm trên Chrome và chỉnh khoảng trống Tin tức–FAQ. Điều chỉnh vùng FAQ ở màn hình trung bình và đưa lối tắt vào luồng trang trên điện thoại để các nút nổi không che nội dung.
- Tải lại Chrome và cuộn từ đầu đến chân trang. Kiểm tra cuối ở 1440, 820 và 390 px xác nhận không có thanh cuộn ngang ngoài trang, nút lịch lớp tách khỏi tiêu đề đánh giá và FAQ không bị lối tắt che. Các tài nguyên đã quan sát không có ảnh lỗi. 128 URL ảnh, video và ảnh dự phòng riêng biệt trả HTTP 200. Đã mô phỏng lỗi tải để xác nhận ảnh dự phòng chỉ được thử một lần.
- Tệp frontend đã chỉnh gồm `index.html`, `reference-home.css` và `reference-carousels.js`.

## Đang thực hiện

- Không còn.

## Chưa thực hiện

- Không còn trong phạm vi sửa trang chủ.

# Tiến độ đối chiếu trang chủ

## Đã hoàn thành

- Đọc lại ghi chú phiên trước. Mở hai trang chủ đang chạy, kiểm kê các section và đo bố cục ở ba khung hiển thị. Đã đối chiếu ảnh đầu trang, điểm cuối trang, trạng thái tải ảnh và các điều khiển được lấy mẫu.
- Lập `HOMEPAGE_REVIEW.md` và kiểm tra 19 hàng, các cột theo yêu cầu và điểm tổng 80/100. Ghi rõ lỗi giao diện, giới hạn chức năng và nhận diện còn sót. Chỉ cập nhật tài liệu.

## Đang thực hiện

- Không còn.

## Chưa thực hiện

- Chưa xác minh được lượt cuộn liền mạch, mức zoom và Network đầy đủ trên Chrome desktop vì điều khiển cửa sổ đã dừng. Giới hạn này được ghi trong báo cáo.
- Đề xuất sửa mã nguồn đã được người dùng phê duyệt. Kết quả triển khai được ghi ở phần dưới.

# Tiến độ sửa trang chủ sau rà soát

## Đã hoàn thành

- **Cao:** Đồng bộ nhận diện Bandstep tại đầu và chân trang chủ. Bỏ các lời cam kết không có chức năng tương ứng, cập nhật CTA lộ trình và ghi rõ nguồn ảnh, biểu đồ, đánh giá và hồ sơ giảng viên.
- **Kiểm tra nhóm Cao:** Trình duyệt tích hợp mở đủ năm slide và đo khung 1440, 820 và 390 px. Không có tràn ngang toàn trang hoặc lỗi Console được ghi nhận. Trang đăng nhập vẫn dùng chân trang chung.
- **Trung bình:** Sửa chiều rộng thẻ Tin tức trên tablet. Đổi thẻ tin thành phần đọc tại chỗ và gom đích trùng vào nút tổng quan. Sao đánh giá hiển thị dạng điểm tham khảo. Cập nhật nhãn hỗ trợ và ghi rõ chủ thể của các địa chỉ tham khảo.
- **Kiểm tra nhóm Trung bình:** Ở khung 820 px, thẻ Tin tức rộng 232 px, băng chuyền tới được mục cuối, tải đủ 10 ảnh và trang không tràn ngang. Thử liên kết tổng quan, liên hệ và mở, đóng dropdown Thư viện bằng Enter, Escape. Không tái hiện lỗi chồng lấn ở khối lớp trực tuyến.
- **Thấp:** Đồng bộ nội dung sáu bước với tính năng hiện có. Giữ ảnh và thông tin trong khối cảm nhận, bỏ các nút mạng xã hội và thao tác phát giả vốn dẫn về Tin tức. Thêm tùy chọn giảm chuyển động cho hiệu ứng thẻ Tin tức.
- **Rà breakpoint cuối:** Sửa khoảng hở giữa các điều kiện CSS và JavaScript khiến thanh điều hướng tràn 111 px ở khung 991 px. Thẻ Tin tức hiển thị ba cột trên khung trung gian từ 768 đến dưới 1200 px. Kiểm tra ở 390, 768, 820, 991, 992, 1024, 1199, 1200 và 1440 px, không thấy tràn ngang hay chồng giữa nút lịch và khối đánh giá.
- **Kiểm tra nhóm Thấp:** Mở và đóng câu hỏi dài ở 390 px, xác nhận lối tắt nằm trong luồng trang trên điện thoại. Thử chuyển banner bằng phím mũi tên và mở, đóng menu ở 991 px. Tới cuối trang, ghi nhận đủ 10 ảnh Tin tức và không thấy lỗi ảnh hiện hữu hay lỗi Console.

## Đang thực hiện

- Không còn.

## Chưa thực hiện

- Xác nhận riêng trên cửa sổ Chrome desktop. Công cụ điều khiển dừng vì không xác định chắc chắn URL của tab. Ba nhóm đã được kiểm tra trực tiếp trên trình duyệt tích hợp.

# Tiến độ hoàn thiện bốn khu vực trang chủ

## Đã hoàn thành

- **Dịch vụ IELTS:** Thay khu sáu bước bằng sáu thẻ dịch vụ của Bandstep, dùng minh họa tạo mới. Đã thử cả sáu đường dẫn nội bộ. Thẻ bằng chiều cao, chia 3, 2 và 1 cột ở khung 1440, 820 và 390 px. Sau tinh chỉnh, mỗi thẻ đo 365 × 435 px ở khung 1440.
- **Đội ngũ giáo viên:** Hiển thị ba hồ sơ hư cấu với chân dung tạo mới, band điểm và tiểu sử minh họa. Đã thử nút trước, sau, phím mũi tên và điểm bốn kỹ năng. Ảnh đang chọn đo 244 × 367 px ở khung 1440 và 206 × 310 px ở 390. Đã sửa thứ tự tải dữ liệu sau lượt kiểm tra đầu.
- **Liên hệ tư vấn:** Đã có biểu mẫu hai cột trên màn hình rộng, thông tin văn phòng mẫu, sáu kênh xã hội, mã Việt Nam mặc định và chỗ dành cho CAPTCHA. Đã thử năm trường trống, email và số điện thoại sai, 501 từ bị báo lỗi, 500 từ hợp lệ chỉ hiện trạng thái chưa gửi. Đã đo bố cục tại 390, 820, 1024 và 1440 px.
- **Tiện ích nổi:** Đã thử cả bốn lối tắt bằng chuột. Sau khi nâng lớp hiển thị, nền liên hệ không còn chặn nút. Hộp thoại Zalo giải thích trạng thái và mở được biểu mẫu. Lối tắt cố định trên màn hình rộng, chuyển vào luồng ở khung hẹp. Khoảng hở với cột liên hệ đạt 46–56 px trong các khung desktop đã đo.
- Đã đối chiếu trang mẫu đang hoạt động ở khung 1440 px. Mẫu có lưới ba cột, chân dung khoảng 258 × 393 px và khung liên hệ hai cột.
- **Kiểm tra cuối:** Tải lại Chrome desktop, cuộn từ đầu qua dịch vụ, thư viện và ảnh giáo viên, xác nhận mục tư vấn và chân trang. Trình duyệt tích hợp bổ sung lượt tương tác và đo ở 7 bề rộng từ 320 đến 1440 px, với 10 ảnh Tin tức tải được và không thấy tràn ngang. Sau tinh chỉnh cuối, kiểm tra lại mã +84 mặc định, hộp thoại Zalo, nút về đầu và Console. Đã cập nhật ROADMAP.md.

## Đang thực hiện

- Không còn trong phạm vi frontend của lần triển khai này.

## Chưa thực hiện

- Kết nối dịch vụ tư vấn, CAPTCHA, dữ liệu giáo viên thật, các kênh liên hệ chính thức và giao diện quản trị.

## Chân trang liên hệ và biểu tượng Zalo

- **Đã hoàn thành:** Bổ sung chân trang Bandstep có giới thiệu, thông tin liên hệ và các nhóm liên kết. Dùng chung dữ liệu và cụm mạng xã hội với khu tư vấn. Đã thay nút chữ Z bằng bong bóng Zalo màu xanh và sửa lớp hiển thị để nút vẫn bấm được khi cuộn đến chân trang.
- **Đã kiểm tra:** Chrome desktop hiển thị chân trang mới. Kiểm tra bổ sung ở 320, 390, 820, 1200 và 1440 px, các nút Zalo mở cùng hộp thoại, liên kết tư vấn chuyển đúng mục và trang chính sách mở được.
- **Đang thực hiện:** Không còn.
- **Chưa thực hiện:** Điền thông tin liên hệ và liên kết Zalo chính thức của Bandstep khi có.

## Tinh chỉnh bốn nút tiện ích theo ảnh

- **Đã hoàn thành:** Đồng bộ kích thước, vị trí và bo góc của hai thẻ Thư viện, Liên hệ, nút về đầu và nút Zalo. Hình minh họa Liên hệ dùng dấu ba chấm để biểu thị nhắn tin. Giữ bố cục gọn khi màn hình hẹp.
- **Đã kiểm tra:** Tại 1920 × 870 px, hai thẻ đo 147 × 136 px, nút về đầu có đường kính 50 px và nút Zalo có đường kính 62 px. Đã thử đủ bốn thao tác và đo sáu khung từ 320 đến 1920 px, không thấy tràn ngang hay lỗi Console trong lượt kiểm tra.

## Đối chiếu và hoàn thiện toàn bộ bố cục trang chủ

- **Đo ban đầu:** Đã xác nhận thứ tự khối trên website mẫu, gồm quả địa cầu giữa thành tích và đánh giá, cùng hai dải đánh giá. Ở cùng khung CSS 1280 × 720 px, mục lớp trên mẫu cao 759 px và trang Bandstep cũ cao 243 px. Vùng hero cùng cao 771 px.
- **Đầu trang, banner:** Giữ cấu trúc điều hướng và năm slide. Thay tên trung tâm bằng dữ liệu minh họa và chuẩn bị ảnh mới cho banner.
- **Dịch vụ:** Điều chỉnh khung chứa và tỷ lệ thẻ theo lượt đo mẫu.
- **Thư viện:** Giữ bốn bộ đề và liên kết hiện có. Thay bìa, chú thích điểm và nền bằng nội dung Bandstep.
- **Lộ trình khóa học:** Giữ tầng, nút và khoảng khung hiện có. Thay hình mũi tên bằng biểu trưng dựng trực tiếp.
- **Lớp trực tuyến:** Khôi phục hàng ba thẻ và vùng xem lịch. Thẻ minh họa dùng khi chưa đủ lớp thực tế. Đang tiếp tục kiểm tra các section.

- **Thành tích:** Thay biểu đồ và ảnh học viên bằng số liệu, hình minh họa riêng, giữ vùng đồ họa rộng và ảnh ghép.
- **Đánh giá:** Khôi phục khối quả địa cầu, dải nhận xét và dải hồ sơ điểm. Nội dung là minh họa, tách khỏi HTML trong data.js. Đã đo nửa đầu ở 1280 px sau chỉnh: hero vẫn cao 771 px, lưới dịch vụ rộng 1140 px và mục lớp cao 711 px. Đã thử mở danh sách trung tâm và Console sạch trong lượt đó.

- **Giáo viên:** Giữ dữ liệu hư cấu và băng chuyền. Tăng chiều rộng thẻ gần kích thước ảnh mẫu, giữ khung chân dung dọc.
- **Đối tác và dải logo:** Giữ thứ tự, hình khối và hai dải chạy. Thay logo và số liệu bên thứ ba bằng nội dung trung tính của Bandstep. Tạm hiển thị trạng thái cập nhật đối tác.
- **Tin tức và Blog:** Giữ lưới 5 cột và hai loại thẻ. Dữ liệu bài viết Bandstep tách riêng, dẫn tới mẹo luyện và các trang đang dùng.
- **FAQ:** Giữ vị trí hình minh họa và accordion, thay hình bằng đồ họa chữ dựng bằng CSS.
- **Tư vấn:** Giữ biểu mẫu, cấu hình và thao tác hiện tại. Điều chỉnh chiều rộng, khoảng đệm và khoảng trống cho nút nổi.
- **Chân trang:** Bổ sung dải cuối và giữ nhóm chính sách, hỗ trợ, luyện thi với thông tin Bandstep.
- **Tiện ích:** Giữ bốn nút đã hoàn thiện và kiểm tra lại khả năng bấm khi các section đổi kích thước.

### Kết quả kiểm tra

- Cùng khung CSS 1280 × 720 px, hero hai trang cao 771 px. Khung dịch vụ Bandstep rộng 1140 px và cao khoảng 865 px so với 1140 × 864 px của mẫu. Mục lớp đạt 751 px so với 759 px. Khối quả địa cầu cao 940 px ở cả hai trang. Khối đánh giá đạt khoảng 1649 px so với 1681 px của mẫu.
- Trình tự đã đối chiếu gồm đầu trang, banner, dịch vụ, thư viện đề, lộ trình, lớp trực tuyến, thành tích, quả địa cầu và đánh giá, giáo viên, đối tác, dải logo, Tin tức và Blog, FAQ, tư vấn và chân trang. Bốn tiện ích hiển thị ngoài luồng trên màn hình rộng.
- Đã kiểm tra Bandstep ở 320, 390, 820, 1024, 1280 và 1440 px. Không phát hiện tràn ngang, ảnh hiện hữu bị lỗi hoặc nút lịch chồng vào phần thành tích. Đã thử menu bằng bàn phím, điều khiển đủ năm slide, chuyển giáo viên, mở FAQ, kiểm tra năm trường trống của form và mở hộp thoại Zalo. Console không báo lỗi trong lượt thử.
- Bảng tài nguyên của trình duyệt ghi nhận đủ ba nhóm ảnh Bandstep. Kiểm tra HTTP với trang, tập lệnh chính, stylesheet và ba tệp ảnh trả về 200. Bộ kiểm thử tài khoản đạt 2/2 với cơ sở dữ liệu kiểm thử riêng.
- Đã đối chiếu trực tiếp ở cùng khung CSS và tới khu vực cuối trên trình duyệt tích hợp. Hệ số hiển thị của hai tab khác nhau. Công cụ điều khiển Chrome desktop dừng vì không xác định chắc chắn URL của cửa sổ, nên chưa xác nhận được mức zoom giống nhau trong Chrome desktop hoặc làm lượt cuộn liền mạch trên hai cửa sổ đó.
- Khác biệt còn lại gồm hình minh họa riêng, cảnh quả địa cầu nằm trong luồng cuộn, nội dung giáo viên và đánh giá mẫu, chân trang dùng thông tin Bandstep và khu tư vấn hẹp hơn ở một số khung để chừa khoảng cho nút nổi.
- Ảnh mới tạo bằng ImageGen tích hợp, lưu tại `assets/reference/bandstep-home-study-scenes.png`. Prompt yêu cầu một ảnh 3 × 2 gồm sáu cảnh học IELTS với nhân vật trưởng thành hư cấu, sách và thiết bị học tập, bảng màu xanh navy và xanh ngọc, hình ảnh không có logo hoặc dữ liệu của website mẫu.

## Khôi phục trang chủ về trước lượt chỉnh toàn trang

- Đã khôi phục năm tệp frontend về mốc sau khi hoàn thành bốn nút tiện ích và trước mục “Đối chiếu và hoàn thiện toàn bộ bố cục trang chủ”. Thư mục dự án không có kho Git. Đã dùng bản HTML trong bộ nhớ đệm và nhật ký sửa từng phần để khôi phục, rồi dùng `git diff --no-index` kiểm tra phạm vi.
- Đã tải lại và kiểm tra trực tiếp chân trang trên Chrome desktop, xác nhận nút Zalo mở hộp thoại. Lượt kiểm tra bổ sung xác nhận cả bốn tiện ích hoạt động, trang có sáu thẻ dịch vụ, mười ảnh trong khối Tin tức và không có lỗi Console.
- Bản trước khi khôi phục được lưu trong `.bandstep-before-restore-20261202-224100`. Giữ các tệp tài nguyên và dữ liệu hiện có.

## Tinh chỉnh mục 6 bước chinh phục IELTS

- **Đã hoàn thành:** Điều chỉnh riêng tiêu đề, mô tả và sáu thẻ dịch vụ trong `index.html` và `reference-home.css` theo ảnh tham chiếu. Bổ sung huy hiệu số 6, căn lại tiêu đề và mô tả từng thẻ, bố trí minh họa cùng nhãn ở nửa dưới và đặt nút Xem thêm vào góc dưới bên phải. Dùng lại minh họa Bandstep cùng sáu đường dẫn nội bộ hiện có.
- **Đã kiểm tra:** Tải lại Chrome desktop và xem cả hai hàng. Lưới rộng 1.424 px với thẻ khoảng 455 × 526 px ở khung 1.920 px. Kiểm tra tám độ rộng từ 320 đến 1.920 px, các thẻ chia 1, 2 hoặc 3 cột theo bề rộng, cùng chiều cao tại mỗi độ rộng và không tràn ngang. Cả sáu nút mở đúng trang đích, Console không báo lỗi trong lượt thử.
- **Đang thực hiện:** Không còn việc trong mục này.
- **Chưa thực hiện:** Các tinh chỉnh ở khu vực khác tiếp tục chờ phê duyệt riêng.

### Minh họa và icon của sáu thẻ

- **Đã hoàn thành:** Dùng lại các SVG của mẫu có sẵn trong `assets/reference` cho sáu thẻ, huy hiệu số 6 và icon ngôi sao. Nút Xem thêm dùng icon mũi tên hiện có của dự án. Thẻ khóa học dùng phần bóng đèn của ảnh mẫu, cùng nhãn lộ trình của Bandstep.
- **Đã kiểm tra:** Xem cả hai hàng trên Chrome desktop, đo bảy độ rộng từ 320 đến 1.920 px và thử cả sáu liên kết. Ảnh và icon hiển thị, không thấy tràn ngang hoặc lỗi Console. Nút Xem thêm giữ chữ trắng khi dùng bàn phím.

## Băng chuyền giảng viên

- **Đã hoàn thành:** Dùng chín ảnh thật có sẵn và hồ sơ tham khảo từ IELTS Online Tests. Hiển thị Nguyễn Thành Luân đầu tiên, ảnh chính ở giữa, ảnh bên nghiêng và danh sách điểm thi, chứng chỉ, kinh nghiệm dưới ảnh. Dữ liệu nằm trong `data.js`, các mục điểm thiếu được bỏ qua.
- **Đã kiểm tra:** Trình duyệt tích hợp tải đủ chín ảnh. Kiểm tra một vòng đầy đủ qua chín hồ sơ, nút trước/sau, phím mũi tên, nhấn ảnh bên và kéo ngang bằng chuột. Đã đo bảy độ rộng từ 320 đến 1.920 px, khung chính 448 × 500 px ở độ rộng 1.920 px, không thấy tràn ngang hoặc lỗi Console. Công cụ kiểm tra cửa sổ Chrome desktop dừng vì không xác định được URL của tab.
- **Checkpoint:** `.bandstep-before-tutor-carousel-20261202` lưu bốn tệp trước khi sửa.

## Tinh chỉnh chân trang theo ảnh mẫu

- **Đã hoàn thành:** Căn lại hai khối phía trên, dải phân cách và bốn cột của chân trang Bandstep. Bổ sung nhóm Liên kết, dùng icon mạng xã hội và ghim vị trí có sẵn. Cột cuối dùng lối tắt Thư viện đề và Lịch lớp trực tuyến của Bandstep.
- **Đã kiểm tra:** Mở chân trang tại cổng 4173 trong trình duyệt tích hợp. Kiểm tra tám bề rộng từ 320 đến 1.920 px, không thấy tràn ngang. Bảy liên kết đã thử mở đúng mục, nút Zalo mở hộp thoại và YouTube báo đang chờ cấu hình. Không thấy lỗi Console trong lượt thử.
- **Checkpoint:** `.bandstep-before-footer-20261203` lưu `index.html` và `reference-home.css` trước khi sửa. So sánh xác nhận thay đổi HTML và CSS giới hạn trong chân trang chủ.

## Avatar mặc định Bandstep

- **Đã hoàn thành:** Dùng hình người xám trên nền tròn sáng cho menu tài khoản, hồ sơ cá nhân và Dashboard học viên. Dashboard ưu tiên ảnh người dùng chọn.
- **Đã kiểm tra:** Xem avatar trong Dashboard ở 1.280 và 390 px. Kiểm tra cú pháp JavaScript và mã hiển thị cho tài khoản thử đã đăng nhập, trạng thái chưa đăng nhập và ảnh chọn riêng.

## Logo Bandstep

- Dùng ảnh PNG 512 × 512 do người dùng cung cấp cho đầu trang, banner, chân trang, trang tài khoản và biểu tượng tab. Tệp gốc được giữ nguyên tại `assets/__header/bandstep-logo.png`.
- Đã xác nhận ảnh tải trên trình duyệt ở 1.280 và 390 px, đồng thời kiểm tra chân trang, trang đăng nhập và đăng ký.

## Thư viện đề thi IELTS

- **Đã hoàn thành.** Phân tích tiêu đề, bộ lọc và danh sách bộ đề theo năm trên trang tham chiếu. Dùng bố cục Thư viện hiện có của Bandstep, bổ sung bìa sách Bandstep, thẻ đề, tám bộ đề mẫu với 64 mục, tìm kiếm, lọc kết hợp, sắp xếp, phân trang và đường dẫn chi tiết. Phần dữ liệu mẫu nằm riêng trong `window.bandstepLibraryCollections` tại `data.js`. Mục Thư viện dùng đường dẫn `#thu-vien` và Header, Footer đang có.
- **Đã kiểm tra.** Node.js chạy được mã hiển thị và các luồng tìm kiếm có dấu, lọc kết hợp, sắp xếp, chuyển trang, kết quả rỗng và xóa bộ lọc. Đã kiểm tra 64 đường dẫn mẫu, các liên kết bộ đề từ trang chủ và liên kết luyện đề có sẵn. Máy chủ cổng 4173 trả HTTP 200 cho các tệp giao diện và logo.
- **Đang thực hiện.** Không còn sửa mã trong phạm vi này.
- **Chưa thực hiện.** Chưa đối chiếu hiển thị và bố cục responsive trực tiếp trên Chrome vì công cụ điều khiển dừng khi không xác định được URL của cửa sổ. Nội dung và đáp án cho bộ đề mẫu thuộc giai đoạn sau.

## Lớp học trực tuyến Bandstep

- **Đã hoàn thành khảo sát.** Kiểm tra các tuyến lớp hiện có và xác nhận Header cùng nút Xem lịch lớp học đã dẫn tới `#lop-truc-tuyen`. Trang tham chiếu báo bảo trì khi mở trực tiếp. Bản nội dung công khai hiển thị lớp nổi bật, danh sách sắp diễn ra, danh sách đã diễn ra và liên kết xem toàn bộ.
- **Đã hoàn thành giao diện.** Có danh sách nổi bật, lớp sắp diễn ra, đang diễn ra và đã kết thúc, lọc theo kỹ năng, nút xem toàn bộ và trang chi tiết. Dữ liệu của 13 lớp minh họa được tách vào `data.js`.
- **Đã hoàn thành tương tác.** Có hộp thoại đăng ký, hủy đăng ký, vào và rời phòng mẫu, cùng trạng thái xem lại. Các thao tác mẫu chạy trên trình duyệt. Lịch lớp thật vẫn truy cập qua mục Lịch lớp trên máy.
- **Đã kiểm tra.** Trình duyệt tích hợp mở trang mới, lọc kỹ năng, mở rộng hai danh sách và thử đăng ký, hủy, vào phòng, rời phòng, xem lại. Đã sửa vùng bấm của tiêu đề xuống dòng và kiểm tra lại. Danh sách có 1–3 cột và không tràn ngang ở 320, 390, 768, 940, 1.280 và 1.440 px. Chi tiết và phòng mẫu dùng được ở 320 px.
- **Đã kiểm tra các trang liên quan.** Hai liên kết từ Header và trang chủ đều mở lịch. Lịch trên máy và bộ lọc cũ vẫn mở được. Trang chủ, đăng nhập, đăng ký và Thư viện hiển thị trên trình duyệt. Đối chiếu hash xác nhận trang chủ, Header, router, máy chủ và tệp khởi động giữ nguyên. Trong `account.js` chỉ thêm các đường dẫn quay về lịch lớp thật sau đăng nhập.
- **Đã xác nhận trên Chrome desktop.** Tải lại Bandstep và quan sát trang lớp cùng Header hiện tại. Mở trực tiếp trang tham chiếu trên Chrome và xác nhận trang báo bảo trì.
- **Chưa thực hiện.** Đối chiếu kích thước, font và màu của trang mẫu đang chờ trang đó hoạt động lại.
- **Checkpoint.** `.bandstep-before-live-lessons-20261203` lưu `live-classes.js`, `live-classes.css`, `data.js` và `account.js` trước khi sửa.

## Cấu trúc repository Bandstep

- **Đã hoàn thành.** Gom giao diện và tài nguyên vào `public/`, mô-đun máy chủ vào `src/`. Bổ sung `package.json` và README hướng dẫn chạy từ bản clone hoặc ZIP. URL của các trang và điểm chạy `serve.mjs` vẫn dùng được.
- **Đã kiểm tra.** `npm test` đạt 3/3, gồm kiểm tra tệp tĩnh ở các URL cũ, luồng tài khoản và dữ liệu lớp cũ. `npm run dev` và `npm start` đều gọi được `serve.mjs`.
- **Đã kiểm tra bản trên máy.** Nạp lại máy chủ Bandstep đang chạy ngầm và xác nhận trang chủ, JavaScript, CSS, logo và kiểm tra trạng thái trả HTTP 200 trên cổng 4173. Lịch khởi động sử dụng cấu hình cũ.
- **Checkpoint.** Commit `e045d90` lưu cấu trúc trước thay đổi.
