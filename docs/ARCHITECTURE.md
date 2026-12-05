# EcoVerse – Kiến trúc hệ thống

> EcoVerse – Phòng thí nghiệm sinh thái số. Nền tảng học tập trực tuyến dùng mô phỏng tương tác cho
> phần Sinh thái học, Sinh học 12 – bộ sách *Kết nối tri thức với cuộc sống*.
> Tài liệu này thay thế bản kiến trúc ECO-LAB trước đây; mọi nhận diện trong mã nguồn, giao diện và tài liệu
> đã được đổi sang EcoVerse.

## 1. Tổng quan

| Hạng mục | Lựa chọn |
| --- | --- |
| Kiểu ứng dụng | Ứng dụng web một trang (SPA), ưu tiên máy tính, responsive máy tính bảng/điện thoại |
| Frontend | React 18 + TypeScript, Vite 6 |
| Biểu tượng | lucide-react |
| Mô hình tính toán | `src/engine/ecology.ts` – hàm thuần, tất định, có kiểm thử |
| Lưu trữ kết quả | `localStorage` (`ecoverse-attempts`), xuất CSV; Supabase là tuỳ chọn |
| Backend | Chưa bắt buộc ở Giai đoạn 1. Supabase client và SQL đã chuẩn bị trong `supabase/` |
| Triển khai | Ảnh tĩnh Alpine/Nginx do AppJet dựng từ `npm run build` |

Không có API riêng ở Giai đoạn 1: mọi mô phỏng chạy phía client để bảo đảm phản hồi tức thời trong lớp học
và hoạt động khi mạng không ổn định. Khi bật Supabase, kết quả bài học có thể đồng bộ mà không phải đổi
kiến trúc mô phỏng.

## 2. Cấu trúc thư mục

```
index.html                 # Tiêu đề, meta, font – nhận diện EcoVerse
src/
  main.tsx                 # Điểm vào React
  app/App.tsx              # Khung 3 vùng, điều hướng module, lưu/CSV kết quả
  modules/ModuleExplorer.tsx  # Khu mô phỏng + bảng điều khiển cho từng bài A01–A07
  components/
    LineChart.tsx          # Biểu đồ đường SVG, chọn được điểm dữ liệu
    LearningSteps.tsx      # 8 bước: nhiệm vụ → … → vận dụng, gợi ý, ghi nhận
    SciencePanel.tsx       # Chế độ Khoa học: tham số, công thức, so sánh, CSV
    StatusPill.tsx         # Nhãn trạng thái Sẵn sàng / Đang phát triển / Theo kế hoạch
  data/
    modules.ts             # Bản đồ Module A–D và toàn bộ bài học
    learning.ts            # Kịch bản nhiệm vụ, gợi ý, kiến thức từng bài
    illustrative-data.json # Dữ liệu giả định, gắn nhãn ASSUMED
  engine/
    ecology.ts             # Mô hình phản ứng, phân bổ, chồng lấp, dịch chuyển ổ sinh thái
    ecology.test.ts        # Kiểm thử bất biến của mô hình
  lib/supabaseClient.ts    # Client tuỳ chọn, không chứa khoá bí mật
  styles/global.css        # Hệ thống thiết kế và bố cục responsive
  types/index.ts           # Kiểu dữ liệu dùng chung
docs/ARCHITECTURE.md       # Tài liệu này
supabase/                  # schema.sql, seed.sql, policies.sql (chuẩn bị cho giai đoạn sau)
public/legacy/             # Nguyên mẫu HTML cũ, giữ để tham chiếu, không dùng trong sản phẩm
```

## 3. Bố cục ba vùng

1. **Vùng 1 – Nội dung:** thanh thương hiệu, tìm kiếm, danh sách Module A–D và bài học, trạng thái từng bài.
   Thu gọn bằng nút “Nội dung” trên thanh trên; trên điện thoại trở thành ngăn kéo có lớp phủ.
2. **Vùng 2 – Mô phỏng trung tâm:** tiêu đề bài, nhãn nguồn dữ liệu, biểu đồ tương tác, ghi chú khoa học.
   Có nút “Mở rộng khu mô phỏng” để ẩn Vùng 3.
3. **Vùng 3 – Bảng điều khiển:** thanh trượt điều khiển, kết quả quan sát, nhiệm vụ học tập, gợi ý, kiến thức
   hình thành, lưu trữ kết quả.

Trạng thái mở/đóng vùng 1 và vùng 3 là cục bộ trong phiên, không cần máy chủ. Ở màn hình ≤1080px, Vùng 3
chuyển xuống dưới Vùng 2; ≤900px Vùng 1 thành ngăn kéo.

## 4. Mô hình mô phỏng

Mọi mô hình nằm trong `src/engine/ecology.ts` và là hàm thuần (không phụ thuộc React), nhờ vậy kiểm thử được
bằng Node.

| Hàm | Vai trò |
| --- | --- |
| `illustrativeResponse(value, optimum, spread)` | Phản ứng dạng chuông (Gauss) 0–100% theo một nhân tố |
| `allocateLimitedResource(supply, demands)` | Phân bổ nguồn sống giới hạn theo tỉ lệ nhu cầu, tổng phân bổ ≤ nguồn cung |
| `descriptiveOverlap(a, b)` | Chỉ số chồng lấp 0–1 sau khi chuẩn hoá hai prôfin |
| `usageProfile(size, optimum, breadth)` | Sinh prôfin sử dụng nguồn sống theo nhóm |
| `scaleDispersion(values, factor)` | Thu hẹp/mở rộng prôfin quanh giá trị trung bình |
| `shiftProfile(values, shift)` | Dịch prôfin trên trục nguồn sống, nội suy giữa các nhóm |

Ánh xạ bài học:

- **A01:** `illustrativeResponse` theo nhiệt độ, chọn loài minh hoạ (ưa lạnh/ôn hoà/ưa ấm).
- **A03:** `scaleDispersion` trên dữ liệu giả định → mức độ tập trung sử dụng nguồn sống.
- **A04:** hai prôfin loài I/II + `descriptiveOverlap` + danh sách kiểm tra bằng chứng.
- **A06:** `shiftProfile` mô phỏng phân hoá ổ sinh thái của loài II, so sánh chồng lấp trước/sau.
- **A02, A05, A07:** đối chiếu nhiều nhân tố, phân bổ nguồn sống giới hạn, tình huống vận dụng.

## 5. Ranh giới khoa học và nhãn dữ liệu

- Mọi số liệu mặc định trong `illustrative-data.json` mang `data_status: ASSUMED` và được hiển thị công khai
  bằng nhãn “Dữ liệu: giả định minh hoạ”.
- `descriptiveOverlap` chỉ là chỉ số mô tả, **không** phải ngưỡng cạnh tranh. Giao diện A04 yêu cầu người học
  xác nhận ba điều kiện (nguồn sống giới hạn, cùng khai thác, có tác động bất lợi) trước khi cho phép kết luận.
- Quy tắc phân bổ theo tỉ lệ nhu cầu trong A05 chỉ minh hoạ nguyên tắc, không phải quy luật phân bổ phổ quát.
- Kiến thức hình thành bám theo nội dung Sinh thái học lớp 12; phần diễn giải mô hình được ghi rõ là mô hình
  giảng dạy.

## 6. Dữ liệu và quyền riêng tư

- Giai đoạn 1 không gửi dữ liệu người học lên máy chủ. Kết quả lưu trong `localStorage` và có thể xuất CSV.
- Khoá đọc cũ `eco-lab-attempts` được đọc một lần để giữ kết quả của người dùng cũ, sau đó ghi vào
  `ecoverse-attempts`.
- `src/lib/supabaseClient.ts` chỉ dùng biến môi trường công khai `VITE_SUPABASE_URL` và
  `VITE_SUPABASE_ANON_KEY`; không bao giờ đặt service-role key trong biến của Vite.
- `supabase/policies.sql` bật RLS cho các bảng dự kiến; chưa kích hoạt vì chưa có xác thực người học.

## 7. Kiểm thử và chất lượng

- `npm test` → `node --import tsx --test` chạy kiểm thử mô hình và kịch bản học tập.
- `npm run build` → `tsc -b` (kiểm tra kiểu toàn bộ `src/`) rồi `vite build`.
- `npm run typecheck` chạy riêng bước kiểm tra kiểu.
- Kiểm thử mô hình tập trung vào bất biến: giá trị trong 0–100, phân bổ không vượt nguồn cung, chồng lấp
  trong 0–1, dịch chuyển 0 giữ nguyên prôfin.

## 8. Lộ trình Giai đoạn 2

- Kích hoạt Module B (quan hệ sinh thái) và C (khám phá loài) với mô phỏng tương tác.
- Bản đồ hệ sinh thái D với mạng lưới thức ăn và dòng năng lượng.
- Đăng nhập giáo viên/học sinh, đồng bộ kết quả qua Supabase, báo cáo lớp học.
- Bổ sung dữ liệu thực nghiệm có nguồn trích dẫn cho từng mô hình, tách khỏi dữ liệu giả định.
