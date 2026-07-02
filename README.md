# Sổ Khách Hàng — QLKH Hyundai

Web app quản lý khách hàng: dùng được trên điện thoại & máy tính (mở bằng trình duyệt, không cần cài đặt), dữ liệu lưu trên cloud ([Supabase](https://supabase.com)) và tự đồng bộ giữa các thiết bị, hoàn toàn miễn phí.

## 1. Cài đặt lần đầu (chỉ làm 1 lần)

### 1.1. Tạo project Supabase (miễn phí)

1. Vào [supabase.com](https://supabase.com), đăng ký/đăng nhập (dùng tài khoản GitHub cho tiện).
2. Tạo **New project** — chọn vùng gần Việt Nam (ví dụ Singapore), đặt mật khẩu database (lưu lại đâu đó an toàn).
3. Vào **SQL Editor** → dán toàn bộ nội dung file [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) → **Run**. File này tạo sẵn tất cả các bảng dữ liệu, cơ chế bảo mật (RLS) và bật đồng bộ thời gian thực.
4. Vào **Authentication → Providers → Email**, đảm bảo đăng nhập bằng "magic link" (OTP qua email) đang bật.
5. Vào **Authentication → URL Configuration → Redirect URLs**, thêm:
   - `http://localhost:5173` (dùng khi chạy thử trên máy)
   - URL thật sau khi deploy (thêm ở bước 3 bên dưới, ví dụ `https://ten-app-cua-ban.vercel.app`)
6. Vào **Project Settings → API**, copy 2 giá trị: **Project URL** và **anon public key**.

### 1.2. Chạy thử trên máy tính

1. Sao chép file `.env.example` thành `.env.local`, dán 2 giá trị vừa copy vào:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
2. Mở terminal tại thư mục này, chạy:
   ```
   npm install
   npm run dev
   ```
3. Mở `http://localhost:5173`, nhập email của bạn để nhận link đăng nhập, bấm vào link trong email → vào được app.

> Lưu ý: `anon public key` an toàn khi để lộ trong code frontend — bảo mật dữ liệu thật sự nằm ở RLS (Row Level Security) đã cấu hình trong bước 1.1.3, không phải ở việc giấu key. Tuyệt đối **không** dùng `service_role key` trong code frontend.

### 1.3. Đưa app lên mạng (deploy, miễn phí)

1. Tạo tài khoản [GitHub](https://github.com) (nếu chưa có), tạo 1 repo mới, đẩy code của thư mục này lên.
2. Tạo tài khoản [Vercel](https://vercel.com) (đăng nhập bằng GitHub cho tiện) → **Add New Project** → chọn repo vừa tạo → Vercel tự nhận diện đây là project Vite.
3. Trong phần **Environment Variables** của Vercel, thêm đúng 2 biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` (giống file `.env.local`) → **Deploy**.
4. Sau khi deploy xong, Vercel cho 1 địa chỉ dạng `https://ten-app.vercel.app` — quay lại Supabase (bước 1.1.5) thêm địa chỉ này vào Redirect URLs.
5. Từ giờ có thể mở app này trên điện thoại/máy tính bất kỳ, dữ liệu luôn đồng bộ vì đều lấy từ cùng 1 nơi (Supabase).

## 2. Cập nhật app sau này

Mỗi khi cần sửa/thêm gì đó (nhờ Claude sửa code), chỉ cần:
```
git add .
git commit -m "mô tả thay đổi"
git push
```
Vercel sẽ tự động build & deploy lại trong khoảng 1 phút, không cần thao tác gì thêm.

## 3. Phạm vi hiện tại

- **1 người dùng** — người đăng nhập đầu tiên tự động có quyền quản trị (admin). Cấu trúc dữ liệu & phân quyền (bảng `profiles`, RLS) đã được thiết kế sẵn sàng để thêm người dùng thứ 2 trở đi sau này, nhưng giao diện quản lý người dùng chưa được xây (sẽ làm khi cần).
- **Không có** tính năng quét ảnh CCCD tự động (đã bỏ để giữ app miễn phí hoàn toàn) — nhập tay ngày sinh/số CCCD nếu cần.
- **Nhắc lịch hẹn**: hiển thị nổi bật mục "Hôm nay & quá hạn" ở Tổng quan, và có thể bật thông báo trình duyệt — thông báo này chỉ hoạt động khi đang mở tab trình duyệt, không phải push khi tắt app/điện thoại.
- **Báo giá**: có thể in trực tiếp hoặc tải về file PDF.
