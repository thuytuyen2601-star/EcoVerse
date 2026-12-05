# EcoVerse – Phòng thí nghiệm sinh thái số

Nền tảng học tập trực tuyến dùng **mô phỏng tương tác** để hỗ trợ dạy học Sinh học, trọng tâm là
**Sinh thái học – Sinh học 12**, bộ sách *Kết nối tri thức với cuộc sống*.

> Giai đoạn 1 hoàn tất phần nền tảng: nhận diện EcoVerse, khung ba vùng, lộ trình Module A–D công khai và
> bảy bài mô phỏng hoạt động thật trong Module A.

## Tính năng đang chạy

- **Khung ba vùng**: (1) điều hướng nội dung, (2) khu mô phỏng, (3) bảng điều khiển – kết quả – nhiệm vụ.
  Vùng 1 và vùng 3 thu gọn được để mở rộng khu mô phỏng; responsive trên máy tính bảng và điện thoại.
- **Lộ trình công khai Module A–D**: bài chưa hoàn thiện hiển thị rõ trạng thái *Đang phát triển* / *Theo kế hoạch*,
  không bị ẩn và không thay bằng nội dung giả.
- **Mô phỏng tương tác** (điều khiển thay đổi kết quả ngay):
  - `A01` Ổ sinh thái theo một nhân tố – đường cong phản ứng theo nhiệt độ, chọn loài minh hoạ.
  - `A02` Ổ sinh thái theo nhiều nhân tố – đối chiếu nhiệt độ và độ ẩm.
  - `A03` Đường cong sử dụng nguồn sống – độ tập trung sử dụng, chọn nhóm tài nguyên.
  - `A04` Sự chồng lấp ổ sinh thái – hai loài, chỉ số chồng lấp, danh sách điều kiện bằng chứng.
  - `A05` Cạnh tranh nguồn sống giới hạn – phân bổ theo nhu cầu, cảnh báo thiếu hụt.
  - `A06` Phân hoá ổ sinh thái – so sánh trước/sau, dịch chuyển prôfin của loài II.
  - `A07` Tổng kết và vận dụng – tình huống hai loài chim, thay đổi điều kiện để lập luận.
- **Nhiệm vụ học tập theo bước** với gợi ý, ghi nhận của học sinh và kiến thức hình thành sau mỗi bước.
- **Lưu kết quả** trong trình duyệt (`localStorage`), xuất CSV theo từng bài hoặc toàn bộ.
- **Nhãn nguồn dữ liệu** minh bạch: mọi số liệu mặc định là giả định minh hoạ (`ASSUMED`), ghi chú khoa học
  nêu rõ giới hạn của mô hình.

## Công nghệ

React 18 · TypeScript · Vite 6 · lucide-react · SVG chart tự viết · Supabase (tuỳ chọn, chưa bật).

## Chạy tại máy

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # kiểm thử mô hình + kịch bản học tập
npm run typecheck  # tsc -b
npm run build      # kiểm tra kiểu và tạo dist/
```

Yêu cầu Node ≥ 20.

## Biến môi trường (tuỳ chọn)

Kết quả học tập ở Giai đoạn 1 chỉ lưu cục bộ nên ứng dụng chạy đầy đủ mà không cần biến môi trường.
Khi bật đồng bộ Supabase, thêm trong **Settings → Environment variables**:

```
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

Chỉ dùng khoá công khai (anon). Không đặt service-role key trong biến của Vite.

## Cấu trúc

Xem [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) để biết chi tiết kiến trúc, mô hình mô phỏng, ranh giới
khoa học và lộ trình Giai đoạn 2. `supabase/` chứa schema, dữ liệu mẫu và chính sách RLS chuẩn bị cho
giai đoạn đồng bộ; `public/legacy/` giữ nguyên mẫu HTML cũ để tham chiếu.

## Trạng thái Giai đoạn 1

| Hạng mục | Trạng thái |
| --- | --- |
| Nhận diện EcoVerse (tiêu đề, brand, tài liệu, khoá lưu trữ) | Hoàn thành |
| Khung ba vùng + thu gọn + responsive | Hoàn thành |
| Lộ trình Module A–D công khai | Hoàn thành |
| Mô phỏng A01, A02, A03, A04, A05, A06, A07 | Hoàn thành (dữ liệu giả định) |
| Lưu kết quả cục bộ + xuất CSV | Hoàn thành |
| Module B, C, D | Đang phát triển – hiển thị công khai, chưa có mô phỏng |
| Đăng nhập và đồng bộ Supabase | Chưa thực hiện (Giai đoạn 2) |
| Dữ liệu thực nghiệm có trích dẫn | Chưa thực hiện – hiện dùng dữ liệu giả định minh hoạ |

## Giai đoạn 4–6 (đã triển khai)

- Module B (8 quan hệ sinh thái), Module C (bọ rùa sáu đốm), Module D (bản đồ 4 hệ sinh thái) đã hoạt động trong màn hình mô phỏng.
- Lưu trữ, đồng bộ, lịch sử phiên bản, sao lưu/khôi phục và chia sẻ nằm trong `src/lib/dataStore.ts`; giao diện ở `src/pages/SitePages.tsx` với định tuyến hash (`src/app/router.ts`).
- Supabase: `supabase/schema.sql` (22 bảng) + `supabase/policies.sql` (RLS 4 vai trò, Storage). Khi chưa có `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`, ứng dụng tự chuyển sang chế độ lưu cục bộ và hiển thị thông báo rõ ràng.
- Báo cáo kiểm thử: `docs/TEST-REPORT.md`.
