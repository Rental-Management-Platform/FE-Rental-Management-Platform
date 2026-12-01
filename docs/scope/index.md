# Scope: Nền tảng quản lý và cho thuê nhà trọ (giao diện)

Giao diện web cho một chợ tin nhà trọ có ba nhóm người dùng: khách và người tìm trọ, chủ trọ, và admin. Backend đã xong toàn bộ, hợp đồng nằm ở `api-for-frontend.md`.

**Build approach:** Tracer Bullet (chạy một sợi chỉ thật, mỏng, xuyên qua mọi tầng trước, rồi dày dần từng đoạn, mỗi lần vẫn chạy trọn vẹn).
**Workflow:** Alpha (sau `/develop` chạy `/check verify`). Mức kỹ càng mặc định của dự án. `/architect` là chỗ nên ghé đầu tiên khi một tính năng có quyết định thật sự, nhưng bỏ qua được nếu bạn đã biết cách làm. Mỗi tính năng có thể mang nhãn riêng (ví dụ `· Beta`) để làm kỹ hơn hay nhẹ hơn.

_Đây là gợi ý để việc xây có thứ tự, không phải bắt buộc. Bỏ qua bất cứ gì không hợp: nếu bạn đã biết cách làm một tính năng, cứ dùng `/develop` và bỏ `/architect`. Bạn quyết định khi nào một tính năng là `done`._

## Điều đã chốt

* Hợp đồng với backend: `api-for-frontend.md` ở thư mục gốc, đội backend cập nhật cùng mỗi thay đổi API.
* Mục đích: demo hoặc đồ án có hạn nộp. Thanh toán chỉ là thanh toán thử.
* Thiết bị: điện thoại trước cho phần công khai, máy tính trước cho khu chủ trọ và khu admin.
* Ngôn ngữ: chỉ tiếng Việt, không làm đa ngôn ngữ.
* Trang công khai (trang chủ, danh sách tin, chi tiết tin, hồ sơ chủ trọ) cần SEO. Mục tiêu trợ năng mặc định là WCAG AA, đổi được.
* Thiết kế: Figma (qua MCP) chỉ dùng đến hết mốc M2 của tính năng 4, cho màu, chữ, nút, đầu trang công khai, ô nhập và các trạng thái. Từ mốc M3, viết mã thẳng trên hệ thiết kế đó, không vẽ thêm Figma. Giao diện vẫn làm đủ, chỉ đổi cách làm. Bố cục từng màn do `/develop` tự quyết dựa trên hệ thiết kế đã có, không cần bạn duyệt từng màn.
* Phạm vi giao diện bám đúng `api-for-frontend.md`: mọi tính năng hợp đồng mô tả đều có dòng riêng, cái gì hợp đồng không mô tả thì không làm (đã đối chiếu 69 API ngày 2026-10-24; chat với 7 API và đánh giá chủ trọ với 8 API được đối chiếu ngày 2026-11-07 và nay có dòng riêng là #34, #35 và #36; đánh giá từng phòng với 8 API, mục 6.41, được đối chiếu ngày 2026-11-10: phần người tìm trọ là #37, phần admin ẩn và gỡ ẩn nằm trong #36 thành một tab riêng). Biểu đồ doanh thu cho admin nằm trong hợp đồng nên giữ. Trang chủ giới thiệu và bản đồ một điểm không có trong hợp đồng nên đã bỏ. Thống kê cho chủ trọ (6.42) và tổng quan cho admin (6.43) được đối chiếu ngày 2026-11-20 và có dòng riêng là #39 và #40 (Slice 7), dùng chung cách vẽ biểu đồ với #26. Báo cáo tin (6.44), xuất Excel doanh thu (6.45) và thông báo trong app (6.46) được đối chiếu ngày 2026-12-01 và có dòng riêng là #41 đến #44 (Slice 8). Chế độ tối để sau.
* Chat, hồ sơ chủ trọ và đánh giá làm theo mạch người tìm trọ nhắn, chủ trọ trả lời, rồi người tìm trọ đánh giá (vì chỉ người đã được chủ trọ trả lời mới đánh giá được): chat (#34) trước, rồi hồ sơ chủ trọ (#15), rồi đánh giá (#35), và kiểm duyệt đánh giá (#36) ở khu admin sau cùng. Đánh giá từng phòng (#37) xây sau #35 vì dùng lại nhiều phần của khu đánh giá chủ trọ; điều kiện viết cũng là chủ trọ đã trả lời trong chat, nhưng về chính tin đó, không phải về bất kỳ tin nào của họ; tab kiểm duyệt của nó nằm trong #36. Hồ sơ chủ trọ nằm ở `/chu-tro/[id]`, hộp thư và cuộc trò chuyện nằm ở `/tin-nhan` và `/tin-nhan/[id]`, dùng chung cho người tìm trọ và chủ trọ.

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| 1 | Stack & architecture | Foundation | done |
| 2 | Coding standards & tooling | Foundation | done |
| 3 | API client & session layer | Foundation | done |
| 4 | Design system & UI foundation | Foundation | done |
| 30 | Type and layout refinement | Foundation | done |
| 5 | Sign up and sign in | Slice 1 | done |
| 6 | First property | Slice 1 | done |
| 7 | Post a listing | Slice 1 | done |
| 31 | Landlord and admin dashboards | Slice 1 | done |
| 8 | Find listings | Slice 1 | done |
| 9 | Listing detail | Slice 1 | done |
| 32 | Searchable ward picker | Slice 1 | done |
| 13 | Search filters and sort | Slice 1 | done |
| 10 | Listing photos | Slice 2 | done |
| 11 | Property fees and amenities | Slice 2 | done |
| 33 | Property location map | Slice 2 | done |
| 12 | Manage my properties and listings | Slice 2 | done |
| 14 | Favorites | Slice 3 | done |
| 34 | Chat with landlords | Slice 3 | done |
| 15 | Landlord profile and follow | Slice 3 | done |
| 35 | Landlord reviews | Slice 3 | done |
| 37 | Listing reviews | Slice 3 | done |
| 16 | Home page | Slice 3 | dropped |
| 17 | Membership status and quota notices | Slice 4 | done |
| 18 | Pricing page | Slice 4 | done |
| 19 | Checkout and order history | Slice 4 | done |
| 20 | Admin shell and users | Slice 5 | done |
| 21 | Listing moderation | Slice 5 | done |
| 36 | Review moderation | Slice 5 | done |
| 22 | Plans and trial settings | Slice 5 | done |
| 23 | Wards and amenities catalog | Slice 5 | done |
| 24 | Permissions by account type | Slice 5 | done |
| 25 | Orders of all landlords | Slice 5 | done |
| 27 | Password recovery | Slice 6 | done |
| 28 | My profile and change password | Slice 6 | done |
| 29 | Location pin on listing detail | Slice 6 | done |
| 38 | My landlord numbers on the account page | Slice 6 | done |
| 39 | Landlord statistics | Slice 7 | done |
| 40 | Admin overview statistics | Slice 7 | done |
| 26 | Revenue statistics | Slice 7 | done |
| 41 | Report a listing | Slice 8 | done |
| 42 | Report moderation | Slice 8 | done |
| 43 | Revenue Excel export | Slice 8 | done |
| 44 | Notifications | Slice 8 | in-progress |

## Các nhóm

Mỗi nhóm có file riêng. Số là số định danh, còn thứ tự xây là thứ tự các dòng trong bảng At a glance (dòng 30 được xếp sau dòng 4 vì xây trước dòng 5), nên trong một file các số không liền nhau.

* [Foundations](foundations.md): nền tảng kỹ thuật và thiết kế (#1 đến #4, và #30). 5 done.
* [Account](account.md): đăng ký, đăng nhập, khôi phục mật khẩu, hồ sơ và thông báo (#5, #27, #28, #44). 3 done, 1 planned (#44).
* [Public](public.md): khách và người tìm trọ, kể cả nhắn tin với chủ trọ, đánh giá chủ trọ, đánh giá phòng, báo cáo tin và bảng giá (#8, #9, #13, #14, #34, #15, #35, #37, #16, #18, #29, #41). 10 done, 1 dropped (#16), 1 planned (#41).
* [Landlord](landlord.md): nhà trọ, tin, gói và đơn của chủ trọ (#6, #7, #10, #11, #12, #17, #19, #32, #33, #38). 10 done.
* [Admin](admin.md): khu quản trị (#20 đến #26, #36, #42 và #43). 10 done.
* [Dashboard](dashboard.md): trang tổng quan của khu chủ trọ và khu admin (#31, #39 và #40). 3 done.

## Các giai đoạn

* **Foundation**: nền tảng trước khi có tính năng nào.
* **Slice 1, vòng lặp lõi**: chủ trọ đăng ký, tạo nhà trọ, đăng tin; khách tìm thấy tin (kể cả lọc theo phường, khoảng giá và sắp xếp, #13) và mở xem. Sợi chỉ mỏng nhưng thật, đã là bộ khung chạy được. Thêm dashboard của hai khu (#31) để vào các trang quản lý bằng cách bấm.
* **Slice 2, tin phong phú hơn**: ảnh, phí, tiện ích, vị trí trên bản đồ, và khu quản lý tin của chủ trọ.
* **Slice 3, tìm và gắn bó**: yêu thích, nhắn tin với chủ trọ, hồ sơ chủ trọ, đánh giá chủ trọ, đánh giá từng phòng (bộ lọc đã chuyển lên Slice 1, trang chủ đã bỏ).
* **Slice 4, gói và thanh toán thử**: trạng thái dùng thử, bảng giá, mua gói.
* **Slice 5, khu admin**: người dùng, kiểm duyệt tin và đánh giá, gói, danh mục, quyền, đơn.
* **Slice 6, tài khoản và hoàn thiện**: khôi phục mật khẩu, hồ sơ cá nhân (bản đồ đã bỏ).
* **Slice 7, thống kê**: thống kê của chủ trọ, tổng quan của admin và doanh thu, dùng chung một cách vẽ biểu đồ và một ô chọn khoảng ngày.
* **Slice 8, báo cáo, xuất file và thông báo**: người dùng báo tin không phù hợp (#41), admin xử lý báo cáo (#42), admin tải Excel doanh thu (#43) và cái chuông thông báo cho chủ trọ và admin (#44). Backend thêm ba phần này ngày 2026-11-30 và 2026-12-01, sau khi sáu slice trước đã xong. #44 xây sau cùng vì thông báo `listing_reported` mở báo cáo của #42.

Hết giờ giữa chừng thì dừng ở bất kỳ giai đoạn nào cũng còn một bản demo chạy được.

## Deferred

Ngoài phạm vi lần này, giữ lại để kế hoạch còn trung thực.

* **Chế độ tối**: giao diện tối cho mọi màn hình · needs a decision
* **Chọn cỡ chữ (thường hoặc lớn)**: cho người muốn chữ to hơn mà không phải phóng trình duyệt; sinh ra từ spec 0004 · needs a decision
* **Kéo thả tệp vào khối ảnh**: chủ trọ kéo ảnh từ máy thả vào khối ảnh của tin; cần thêm trạng thái kéo qua và cách dùng bằng bàn phím; sinh ra từ spec 0007 · needs a decision
* **Chọn nơi chạy khi demo trên mạng (hosting)**: chọn nơi đặt FE và API trước khi demo online. Cookie đăng nhập là `SameSite=Strict`, nên hai nơi khác site cần proxy; xem mục "If hosting changes" trong spec 0001. Sau khi chọn, dán thử một liên kết tin vào Zalo và Telegram để xem thẻ xem trước; nếu không có thẻ thì đặt `htmlLimitedBots` (spec 0010) · needs a decision
* **Cứng hóa lớp phiên khi hai tab đổi tài khoản**: tab B còn là khách ở `/login` trong khi tab A đã đăng nhập, rồi B đăng nhập tài khoản khác thì cookie làm mới đổi, còn tab A vẫn hiện người cũ. Sau mỗi lần làm mới cần gọi `/auth/me` và so `user.id`. Phải sửa spec 0002; sinh ra từ spec 0005 · needs a decision
* **Liên kết về dashboard từ trang "không có quyền"**: người của loại tài khoản khác mở nhầm `/landlord` hay `/admin` thấy trang báo không có quyền, nên có thêm nút về dashboard của chính họ; sinh ra từ spec 0008 · needs a decision
* **Ảnh chia sẻ mặc định cho trang tìm tin**: trang `/` chưa có ảnh trong thẻ chia sẻ (Open Graph chỉ có chữ); #9 (spec 0010) làm thẻ chia sẻ cho từng tin bằng ảnh đầu của tin, nên tin chưa có ảnh vẫn chỉ có chữ; một ảnh mặc định cho trang này và cho các tin đó cần một ảnh đã được thiết kế sẵn; sinh ra từ spec 0009 và 0010 · needs a decision
* **Đổi nhà cung cấp bản đồ trước khi có người dùng thật**: bản đồ và tìm địa chỉ của #33 dùng hình bản đồ OpenStreetMap và Nominatim công cộng (không khóa, không đảm bảo, một yêu cầu mỗi giây cho cả trang), hợp với bản demo nhưng không hợp với lượng truy cập thật; khi cần thì chọn nhà cung cấp có điều khoản cho phép (MapTiler và Goong đã được cân nhắc, xem rationale của spec 0011); chỉ phải đổi `config.ts` và `api/nominatim.ts`; sinh ra từ spec 0011 · needs a decision
* **Chờ backend, chưa có API nên đừng dựng màn hình**: lịch sử kiểm duyệt, kháng nghị khi bị ẩn tin, lọc "Tin của tôi" theo nhà trọ và số đếm tin theo từng trạng thái (sinh ra từ spec 0019), danh sách đang theo dõi, đổi email, ảnh đại diện, xóa tài khoản, đổi thứ tự ảnh, chi tiết một tài khoản và sắp xếp ở danh sách người dùng, tìm đơn theo mã hoặc email chủ trọ, xuất file ngoài Excel doanh thu theo gói (file đó có ở #43), doanh thu theo từng chủ trọ, hoàn tiền, đổi gói giữa kỳ, lọc tin công khai theo diện tích, tiện ích, tiền cọc hay ngày vào ở (hợp đồng mục 6.19 chỉ có từ khóa, phường, khoảng giá và sắp xếp). Với đánh giá chủ trọ (mục 6.40): báo cáo một đánh giá, chủ trọ trả lời đánh giá, phân bố số sao, lọc hoặc sắp xếp theo số sao, ảnh trong đánh giá, bình chọn "hữu ích", tìm theo chữ trong nhận xét, lịch sử kiểm duyệt đánh giá, đánh giá ẩn danh. Với đánh giá phòng (mục 6.41): các mục vừa kể cũng chưa có ở đây, và thêm sao trên thẻ tin (bốn danh sách thẻ tin là trang tìm tin, tin đã lưu, tin dưới hồ sơ chủ trọ và tin của chủ trọ chưa có `reviewCount` và `ratingAverage`, nên thẻ chưa hiện được sao). Với chat (mục 6.39): sửa hoặc xóa tin nhắn, chặn một người, ảnh hoặc tệp trong tin nhắn, thông báo qua email hoặc đẩy, dấu "đã xem" cho bên kia, màn hình chat cho admin. Với báo cáo tin (mục 6.44): chủ trọ xem báo cáo về tin của mình. Với thông báo (mục 6.46): kênh đẩy hay email.
* **Tô đậm phần chữ khớp trong ô chọn phường**: tô đậm chữ vừa gõ trong các dòng kết quả, để người gõ không dấu thấy vì sao một dòng khớp; cần ánh xạ vị trí chữ giữa bản có dấu và không dấu, nên cố ý bỏ qua lần này; sinh ra từ spec 0015 · needs a decision
* **Trang phường riêng được lập chỉ mục**: `?wardCode=` đứng một mình có tiêu đề, mô tả, canonical riêng và vào sitemap, để tìm kiếm theo khu vực ("phòng trọ phường X"); cần đọc tên phường ở `generateMetadata` và tính lại giới hạn 300 lần một phút; #13 cố ý chỉ lập chỉ mục trang thường; sinh ra từ spec 0016 · needs a decision
* **Kết quả tìm tin hiện được khi tắt JavaScript**: danh sách nằm trong khung chờ chỉ hiện khi có script, nên người tắt JavaScript chỉ thấy khung chờ (khoảng trống đã biết của #8, ghi ở `verify.md` của spec 0009); #13 giữ nguyên và cho bộ lọc cần JavaScript; sinh ra từ spec 0009 và 0016 · needs a decision
* **Hộp thư hai cột trên máy tính**: danh sách cuộc trò chuyện bên trái và nội dung bên phải trên màn hình rộng, trong khi điện thoại vẫn là hai màn riêng (`/tin-nhan` và `/tin-nhan/[id]`); sinh ra từ #34 · needs a decision
* **Tự biến liên kết trong tin nhắn thành bấm được**: tin chat hiện là chữ thô nên người dùng phải tự chép liên kết; muốn bấm được thì chỉ cho `http` và `https`, thêm `rel="noopener noreferrer"`, tuyệt đối không dùng HTML, và cần một quyết định riêng về an toàn; sinh ra từ spec 0012 · needs a decision
* **Liên kết từ số tài khoản bị khóa sang danh sách người dùng đã lọc**: ở khối "Tài khoản" của tổng quan admin, số "bị khóa" bấm vào mở `/admin/users` đã lọc theo trạng thái khóa (hợp đồng nói các số này bằng `total` của `GET /users` với cùng bộ lọc); #40 cố ý chỉ cho dải "Cần xử lý" có liên kết; sinh ra từ spec 0025 · needs a decision
* **Nút "Đọc lại" và giờ đọc ở tổng quan admin**: #40 giữ kết quả 5 phút và không đọc lại khi lấy lại tiêu điểm vì máy chủ chậm khoảng 3 giây; nếu admin cần số mới ngay trong 5 phút đó thì thêm nút kèm giờ đọc cạnh thanh khoảng ngày; sinh ra từ spec 0025 · needs a decision
* **Doanh thu quá 366 ngày và lựa chọn "tất cả"**: trang doanh thu (spec 0026) giữ giới hạn 366 ngày của ô chọn khoảng ngày dùng chung, dù API nhận ngày từ năm 2000 đến 2100, nên xem lâu hơn một năm hay xem toàn bộ cần một mức tối đa mới trong `src/lib/date-range.ts` hoặc một ô chọn riêng của trang; sinh ra từ spec 0026 · needs a decision
* **So kỳ trước và doanh thu theo chủ trọ ở trang doanh thu**: `GET /orders/revenue` chưa có hai thứ này (mục 6.38 ghi là đã hoãn), nên trang doanh thu không có mũi tên so kỳ trước hay bảng theo chủ trọ; khi backend thêm thì mới làm. Nút xuất thì đã có API cho file Excel theo gói (mục 6.45) và nằm ở #43; xuất CSV và sheet theo ngày vẫn chưa có (chọn kỳ tự do cho file Excel thì spec 0027 đã làm); sinh ra từ spec 0026 · needs a decision
* **Excel doanh thu: ngày xa hơn và nút dùng khoảng đang xem**: ô chọn ngày của file dùng lịch có sẵn nên chỉ chọn được từ đầu năm ngoái, và ô năm chỉ liệt kê năm nay cùng bốn năm trước; ai cần kỳ cũ hơn thì cho `DatePicker` thêm giới hạn năm và nới `exportYears`. Một nút chép khoảng ngày đang xem trên trang vào hai ô ngày của file cũng chưa có; sinh ra từ spec 0027 · needs a decision
* **Ghi chú "Biểu đồ" trong `design.md`**: `design.md` chưa có luật nào cho biểu đồ; spec 0024 chốt một đường màu `primary` trên vùng nhạt, spec 0025 thêm đường thứ hai nét đứt màu `info` kèm chú thích, không hiệu ứng chuyển động, lưới lấy từ `border`; cần một ghi chú ngắn để trang thứ ba (#26) theo cùng kiểu; sinh ra từ spec 0024 và 0025 · needs a decision
* **Backend đã bỏ khỏi kế hoạch, đừng làm**: duyệt tin trước khi hiện, VNPay, xác thực chủ trọ bằng giấy tờ, liên hệ chủ trọ có giới hạn mỗi ngày, đẩy tin và tin nổi bật, kiểm tra tại chỗ, quảng cáo, dashboard thu chi, tìm quanh một địa điểm, đổi loại tài khoản. Báo cáo tin xấu từng nằm trong danh sách này, backend thêm lại ngày 2026-11-30 (nay là #41 và #42).

## Legend

**The decision box.** Mỗi tính năng có đúng một ô quyết định, là bước con có nhãn kết thúc bằng `(spec)`. Cách viết đổi theo chỗ (`Design it (spec)` thường gặp, `Decide the stack (spec)` ở Stack & architecture), nên các skill tìm theo đuôi `(spec)`, không so nhãn chính xác. Mọi ô khác là ô thực thi, `/architect` không bao giờ tick chúng.

**Vòng đời của một tính năng**: kế hoạch cập nhật khi tính năng đi tới; mỗi dòng cho biết trạng thái và ai đặt:

| State | Set by | The feature shows |
|---|---|---|
| `planned` · needs a decision | `/scope` | một ô: `Design it (spec): /architect <feature>` |
| `planned` (không cần quyết định) | `/scope` | một ô: `Build it: /develop <feature>` |
| `in-progress` (đã thiết kế) | **`/architect` khi ghi spec** | `Design it` đã tick; spec được liên kết; `Build it: /develop <feature>` kèm **2 đến 5 mốc**; ô kết thúc theo mức (`Verify it` từ Alpha trở lên, `Test it` từ Beta, `Review it` và `Document it` ở GA) |
| `in-progress` (đang xây) | `/develop` | các mốc con được tick dần; con trỏ tới mã được điền |
| `in-progress` (đã kiểm chứng) | `/check verify` | `Build it` và các mốc đã tick; `Verify it` đã tick |
| `done` | **bạn, khi bạn thấy xong** (skill nào cũng đặt được khi bạn nói); `/sync` đối chiếu | các ô đã chạy được tick, ô bỏ qua được đánh dấu bỏ qua; ô cuối của mức (`Prototype` sau `/develop`; `Alpha` sau `/check verify`; `Beta` và `GA` sau `/test`) là chỗ gợi ý để gọi là xong |

* **Bước kế tiếp** là ô chưa tick đầu tiên, luôn là một lệnh hoặc một mốc có theo dõi.
* **needs a decision** nghĩa là chạy `/architect` trước; ngược lại đi thẳng `/develop` (hoặc `/audit` với chuẩn mã và công cụ). Nhãn biến mất sau khi spec được ghi.
* **Các việc xây nhỏ nằm trong `## Build plan` của spec**, không nằm ở đây: kế hoạch chỉ giữ phần tóm tắt các mốc.
* **Status**: `planned` rồi `in-progress` rồi `done`, thêm `existing` (có trước quy trình) và `dropped` (bỏ khỏi phạm vi, giữ lại để có lịch sử).
* **Nhãn mức quy trình** cạnh tiêu đề (ví dụ `· Beta`) đặt mức kỹ càng của riêng tính năng đó cao hay thấp hơn mặc định; không có nhãn là theo mặc định.
* **Workflow** (dòng đầu file) là mức mặc định cho phần chạy sau `/develop`: **Prototype** không chạy gì (tin vào bước tự kiểm của develop); **Alpha** chạy `/check verify`; **Beta** thêm `/test`; **GA** thêm `/check review` bằng mô hình khác rồi `/document`. Một tính năng xây trên quyết định chưa được xác nhận (spec `Assumed`) vẫn được gắn cờ, nhưng không chặn `done`.
* **Dòng con trỏ** (`spec <n> · code in <path>`): liên kết spec do `/architect` thêm, đường dẫn mã do `/develop` thêm.
