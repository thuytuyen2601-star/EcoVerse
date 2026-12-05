# Triển khai ECO-LAB V1.1 lên website trực tuyến

## A. Chạy và kiểm thử cục bộ

Yêu cầu Node.js 20+ và npm. Với bộ test hiện tại, dùng Node.js 22+.

```bash
npm install
npm run dev
npm run test:engine
npm run build
npm run preview
```

Nếu `npm install` lỗi DNS hoặc không truy cập được `registry.npmjs.org`, kiểm tra kết nối mạng/proxy/DNS rồi chạy lại. Không xóa `package-lock.json` nếu repository đã có lockfile được nhóm thống nhất.

## B. Triển khai frontend lên Vercel

1. Tạo repository GitHub cho ECO-LAB.
2. Đẩy mã nguồn (không đẩy `node_modules`, `dist`, `.env`).
3. Trong Vercel chọn Add New → Project và kết nối repository.
4. Cấu hình:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
5. Deploy và kiểm tra URL preview trước khi gắn tên miền.

## C. Chuẩn bị Supabase

1. Tạo một Supabase project do chủ dự án quản lý.
2. Mở SQL Editor và chạy lần lượt:
   - `supabase/schema.sql`
   - `supabase/seed.sql`
   - `supabase/policies.sql`
3. Tạo tài khoản đầu tiên bằng Supabase Auth.
4. Sau khi trigger tạo profile, quản trị viên dự án dùng SQL Editor (quyền tin cậy) để nâng vai trò tài khoản đầu tiên thành admin, thay UUID bằng ID thực tế:

```sql
update public.profiles
set role = 'admin'
where id = 'UUID-TAI-KHOAN-QUAN-TRI';
```

5. Trong Vercel Project Settings → Environment Variables, khai báo:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Redeploy sau khi thêm biến môi trường.

**Bảo mật:** chỉ dùng anon/publishable key trong frontend. Tuyệt đối không đưa `service_role` key vào biến `VITE_*`, mã nguồn frontend hoặc GitHub. Không bỏ qua RLS. Kiểm thử chính sách bằng ít nhất ba vai trò student, teacher và admin trước khi dùng dữ liệu học sinh thật.

## D. Trạng thái tích hợp hiện tại

- Có file client tùy chọn `src/lib/supabaseClient.ts` và biến môi trường mẫu.
- Có schema, dữ liệu seed và bộ chính sách RLS dự thảo.
- Chưa có URL/anon key của dự án nên chưa thể kết nối vào Supabase cụ thể.
- Chưa bật đăng nhập, đồng bộ attempts hoặc trang quản trị; dữ liệu học tập hiện vẫn lưu trong localStorage.
- Chưa publish lên Internet vì cần repository và quyền truy cập tài khoản triển khai của chủ dự án.

## E. Kiểm tra trước khi công khai

- Chạy `npm run test:engine` và `npm run build` thành công.
- Kiểm thử Chrome, Edge, Firefox và thiết bị di động.
- Kiểm tra lưu/tải lại trang và xuất CSV tiếng Việt.
- Kiểm tra RLS bằng tài khoản student, teacher, admin; xác nhận student không thể đọc `question_keys` hoặc dữ liệu của học sinh khác.
- Không nhập dữ liệu cá nhân học sinh trước khi đăng nhập, phân quyền, RLS và quy trình bảo vệ dữ liệu được kiểm thử.
