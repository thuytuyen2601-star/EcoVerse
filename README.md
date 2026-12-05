# ECO-LAB V1.1 – Website starter

Website frontend cho hệ thống mô phỏng sinh thái ECO-LAB. Phiên bản này có khung website thống nhất cho Module A–D; hoàn thiện nội dung học tập của Module A từ A01 đến A07; Module B–D được hiển thị với trạng thái đang phát triển/theo kế hoạch.

## 1. Yêu cầu
- Node.js 20 trở lên (khuyến nghị Node.js 22).
- npm.

## 2. Chạy trên máy tính
```bash
npm install
npm run dev
```
Mở địa chỉ Vite hiển thị trong terminal (thường là `http://localhost:5173`).

## 3. Kiểm thử logic và build
```bash
npm run test:engine
npm run build
npm run preview
```
Bộ test logic dùng Node.js 22+ (`--experimental-strip-types`). `dist/` là thư mục đầu ra sau khi build thành công.

## 4. Cấu trúc thư mục
```text
eco-lab-v1/
├── public/legacy/              # Prototype HTML cũ để đối chiếu
├── src/
│   ├── app/                    # Khung ứng dụng và điều hướng
│   ├── components/             # Biểu đồ, nhiệm vụ, kiến thức, nhãn trạng thái
│   ├── data/                   # Cấu hình module và nhiệm vụ học tập
│   ├── engine/                 # Hàm mô phỏng dùng chung và kiểm thử logic
│   ├── lib/                    # Kết nối Supabase tùy chọn
│   ├── modules/                # Màn hình mô phỏng theo bài
│   ├── styles/                 # CSS responsive
│   ├── types/                  # Kiểu dữ liệu TypeScript
│   └── main.tsx
├── docs/                       # Kiến trúc
├── supabase/                   # Schema, seed và RLS policies
├── .env.example
└── package.json
```

## 5. Phạm vi chức năng
- Khung điều hướng đủ Module A, B, C, D.
- Module A: A01–A07 có nhiệm vụ, gợi ý, ghi nhận câu trả lời và kiến thức tổng kết.
- A01: khảo sát phản ứng theo một nhân tố.
- A02: hiển thị riêng phản ứng theo nhiệt độ và độ ẩm; không tự ý gộp thành một công thức tổng hợp.
- A03: đường cong sử dụng nguồn sống.
- A04: chồng lấp ổ sinh thái; không kết luận cạnh tranh chỉ từ chồng lấp.
- A05: phân bổ nguồn sống giới hạn bằng quy tắc tỉ lệ minh họa; tổng phân bổ không vượt nguồn cung.
- A06: hai biểu đồ trước/sau trên cùng nhóm và thang đo.
- A07: tình huống vận dụng và yêu cầu bằng chứng trước khi kết luận.
- Bộ máy dùng chung: phản ứng minh họa, phân bổ nguồn sống, chỉ số chồng lấp mô tả.
- Lưu kết quả thử nghiệm trong `localStorage`; xuất CSV.
- Giao diện responsive.

## 6. Trạng thái dữ liệu
- `TEXTBOOK`: kiến thức/dữ liệu SGK.
- `EMPIRICAL`: dữ liệu thực nghiệm có nguồn cụ thể.
- `ASSUMED`: dữ liệu giả định dùng để minh họa hoặc kiểm thử.
- `CALCULATED`: giá trị tính toán.
- `UNVERIFIED`: chưa xác minh đủ nguồn.

Các dữ liệu đồ thị hiện tại trong Module A vẫn là giả định minh họa. Không sử dụng chúng để kết luận thực nghiệm về một loài cụ thể.

## 7. Supabase và triển khai
- Đã thêm client tùy chọn `src/lib/supabaseClient.ts`.
- Đã chuẩn bị `supabase/schema.sql`, `supabase/seed.sql` và `supabase/policies.sql`.
- Điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` vào `.env.local` để cấu hình client. Không đưa service-role key vào frontend.
- Đồng bộ attempts, đăng nhập, phân quyền và trang quản trị chưa kích hoạt; cần thông tin dự án Supabase và kiểm thử RLS trước.
- Hướng dẫn chi tiết: `DEPLOYMENT.md`.

## 8. Giới hạn kiểm thử của bản bàn giao
Bộ kiểm thử logic có thể chạy độc lập bằng Node. Trong môi trường tạo bản này, `npm install` không hoàn tất do lỗi phân giải DNS tới `registry.npmjs.org`; vì vậy chưa thể xác nhận `npm run build` hoặc kiểm thử tương tác trình duyệt tại đây. Hãy chạy các lệnh ở mục 2–3 trên máy có kết nối npm registry trước khi deploy.
