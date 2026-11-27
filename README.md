# PTIT Found – Tìm đồ thất lạc

Bài thực hành TH03, dùng Next.js 16 App Router, React và TypeScript. Giao diện dùng CSS thuần, không Tailwind.

## Tiến độ

Đã hoàn thành các trang công khai, đăng nhập, kiểm duyệt, quản lý tin cá nhân và bộ kiểm thử (Phần 1–4).

| Đường dẫn | Nội dung | Chiến lược render |
| --- | --- | --- |
| `/` | Trang chủ, số tin công khai | SSG |
| `/posts` | Tìm kiếm, lọc loại tin, sắp xếp qua URL | SSR |
| `/posts/[id]` | Chi tiết, metadata, OpenGraph, JSON-LD | SSG cho 10 tin đầu + ISR 30 giây |
| `/robots.txt` | Quy tắc cho công cụ tìm kiếm | Tĩnh |
| `/sitemap.xml` | Danh sách URL công khai | Động |
| `/login` | Đăng nhập bằng tài khoản mẫu | SSR |
| `/my-posts` | Đăng tin, lọc danh sách cá nhân, xem thêm và đánh dấu đã nhận lại | SSR |
| `/admin` | Duyệt hoặc ẩn tin đang chờ | SSR |

Layout `(member)` hiển thị nhãn “Khu vực thành viên” trên hai trang riêng tư.

## Chạy ứng dụng

Yêu cầu Node.js từ **22.12** trở lên. Chạy các lệnh sau trong thư mục `found`:

```powershell
npm install
npm run dev
```

Mở `http://localhost:3000`. Để kiểm tra SSG/SSR/ISR, dừng chế độ dev và chạy bản production:

```powershell
npm run build
npm start
```

`next.config.ts` không bật Cache Components để dùng được `revalidate = 30`. Các trang công khai không đọc cookie hoặc phiên đăng nhập trong layout gốc.

## Dữ liệu và kiểm tra Phần 1

Dữ liệu mẫu có 36 tin: 24 được duyệt, 6 chờ duyệt, 6 đã ẩn. Chỉ tin được duyệt và chưa nhận lại mới công khai. Dữ liệu nằm trong bộ nhớ server và trở về ban đầu khi khởi động lại tiến trình.

- `/posts`: 24 tin; lọc “Thất lạc” hoặc “Nhặt được”: 12 tin mỗi loại.
- `/posts?q=thẻ`: 5 tin.
- `/posts?q=điện thoại&kind=Thất%20lạc`: 3 tin.
- `/posts?q=xyz`: thông báo không có tin phù hợp.
- `/posts?sort=date-desc`: tin đầu “Nhặt được thẻ ngân hàng”, ngày 16/11/2026.
- `/posts?sort=date-asc`: tin đầu “Mất thẻ sinh viên”, ngày 01/11/2026.
- `/posts/2`: có tiêu đề SEO, OpenGraph và JSON-LD trong HTML nguồn.
- `/posts/5`, `/posts/6`, `/posts/999`: trang không tìm thấy, HTTP 404.
- `/posts`: giờ “Render lúc” đổi theo request. Chi tiết giữ giờ “Cập nhật lúc” trong chu kỳ ISR; sau 30 giây, request đầu kích hoạt tái tạo nền, request sau nhận HTML mới.

Bản production đã được kiểm tra 62 điều kiện về dữ liệu, HTML, mã HTTP và cấu hình render.

## Kiểm tra Phần 2

| Tài khoản mẫu | Mật khẩu | Vai trò |
| --- | --- | --- |
| `sv01@ptit.edu.vn` | `sv123456` | Thành viên |
| `sv02@ptit.edu.vn` | `sv123456` | Thành viên |
| `admin@ptit.edu.vn` | `admin123` | Quản trị |

- Mở `/my-posts` khi chưa đăng nhập để kiểm tra chuyển hướng tới `/login`. Thành viên quay lại đúng địa chỉ, quản trị viên được đưa đến `/admin`.
- Tài khoản thành viên vào `/admin` sẽ được chuyển tới `/forbidden`.
- Tài khoản quản trị vào `/admin` sau khi đăng nhập từ menu và có thể duyệt hoặc ẩn tin đang chờ. Khi duyệt tin số 5, trang chủ và bảng tin hiện 25 tin, đồng thời `/posts/5` mở được ngay.

## Kiểm tra Phần 3

- Khi chưa sửa dữ liệu mẫu, `sv01@ptit.edu.vn` có 27 tin và `sv02@ptit.edu.vn` có 9 tin. Trang hiện 8 tin đầu và tăng thêm 8 mỗi lần bấm **Xem thêm**. Bộ lọc theo trạng thái được giữ trên URL.
- Gửi form trống để xem lỗi từng ô. Thử đổi loại liên hệ sang Email và nhập `abc` để kiểm tra thông báo và việc giữ lại dữ liệu đã nhập.
- Tin hợp lệ được đưa lên đầu danh sách với trạng thái **Chờ duyệt**. Trang `/my-posts` dành cho thành viên. Quản trị viên mở đường dẫn này sẽ được đưa về `/admin`.
- Thành viên có thể đánh dấu tin công khai của mình là **Đã nhận lại**. Trang chủ và bảng tin giảm số tin công khai, còn đường dẫn chi tiết của tin trả về 404.

## Kiểm tra Phần 4

```powershell
npm test
npm run coverage
npm run build
```

Vitest và React Testing Library kiểm tra phân quyền, dữ liệu đăng tin, danh sách cá nhân, định dạng ngày và hành vi của form đăng tin. Lệnh đo độ phủ yêu cầu từng file `permissions.ts`, `post-validate.ts`, `format.ts` và `PostForm.tsx` đạt ít nhất 70% số dòng. Xem báo cáo chi tiết tại `coverage/index.html` hoặc [ảnh bảng độ phủ](coverage.png).

## Cấu hình đăng nhập

File `.env.example` chỉ có dòng `AUTH_SECRET=`. `.env.local` dùng cho khóa bí mật cục bộ. Nếu cần tạo lại khóa:

```powershell
node -e "require('node:fs').writeFileSync('.env.local', 'AUTH_SECRET='+require('node:crypto').randomBytes(32).toString('base64')+'\n')"
```
