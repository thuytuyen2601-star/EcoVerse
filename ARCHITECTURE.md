# ECO-LAB – Kiến trúc và mô hình dữ liệu V1.1

## 1. Kiến trúc phân lớp

```text
Presentation (React + TypeScript)
  ├─ App shell / navigation
  ├─ Module screens (A–D)
  └─ Shared UI (chart, task guide, knowledge panel, data labels)

Learning & Simulation
  ├─ Learning flow: task → manipulation → observation → response → synthesis
  ├─ Shared domain functions: response profile, resource allocation, descriptive overlap
  ├─ Simulation state: controls, derived values, event-ready state
  └─ Visualization: SVG / charts / result tables

Domain data
  ├─ Module / lesson / task / question
  ├─ Ecosystem / species / interaction
  └─ Parameter / source / data-status

Persistence
  ├─ V1: localStorage + CSV export
  └─ Target: Supabase Auth + PostgreSQL + Row Level Security
```

## 2. Nguyên tắc thiết kế
- Tách dữ liệu khỏi giao diện và thuật toán mô phỏng.
- Mỗi bài học được định nghĩa bằng `lesson_id`, không gắn cứng vào tên trang.
- Thành phần biểu đồ, nhiệm vụ, gợi ý, lưu kết quả dùng chung.
- Thời gian hoạt ảnh (`animation_time`) tách khỏi thời gian sinh thái (`ecological_time`).
- Mỗi tham số phải có trạng thái dữ liệu và phạm vi áp dụng.
- Không tự động suy diễn cạnh tranh chỉ từ sự chồng lấp ổ sinh thái.
- Mô hình minh họa phải gắn nhãn `ASSUMED`; không được diễn giải thành kết quả thực nghiệm.

## 3. Bộ máy mô phỏng dùng chung hiện có

`src/engine/ecology.ts` hiện có ba hàm thuần, không phụ thuộc giao diện:
- `illustrativeResponse(value, optimum, spread)`: đường phản ứng minh họa, giới hạn kết quả 0–100.
- `allocateLimitedResource(supply, demands)`: phân bổ nguồn sống theo tỉ lệ nhu cầu trong tình huống thiếu hụt; tổng phân bổ không vượt nguồn cung.
- `descriptiveOverlap(a, b)`: chỉ số mô tả chồng lấp giữa hai phân bố đã chuẩn hóa; không phải ngưỡng xác định cạnh tranh.

Đây là các quy tắc kỹ thuật phục vụ dạy học, không phải bộ phương trình sinh thái phổ quát. Mỗi module phải khai báo rõ phạm vi sử dụng và trạng thái dữ liệu.

## 4. Mô hình dữ liệu logic

| Thực thể | Khóa chính | Liên kết / mục đích |
|---|---|---|
| profiles | id = auth user id | Vai trò người dùng |
| classes | id | Lớp, giáo viên phụ trách |
| class_members | id | Liên kết học sinh với lớp |
| modules | id | A, B, C, D |
| lessons | id | A01, A02…; thuộc module |
| ecosystems | id | Hệ sinh thái |
| species | id | Loài và phân loại |
| ecological_interactions | id | Quan hệ giữa các loài và bằng chứng |
| ecological_factors | id | Nhân tố sinh thái và đơn vị |
| simulation_configs | id | Cấu hình phiên bản của mô phỏng |
| parameters | id | Giá trị, đơn vị, điều kiện, trạng thái dữ liệu |
| data_sources | id | Tài liệu/nguồn của dữ liệu |
| tasks | id | Nhiệm vụ theo thứ tự |
| questions | id | Câu hỏi công khai cho người học |
| question_keys | question_id | Đáp án và ghi chú chấm; chỉ admin được đọc |
| attempts | id | Một lượt học/làm mô phỏng |
| attempt_answers | id | Câu trả lời theo nhiệm vụ/câu hỏi |
| simulation_events | id | Nhật ký sự kiện trong mô phỏng |

## 5. Quy ước trạng thái dữ liệu

| Mã | Ý nghĩa | Yêu cầu tối thiểu |
|---|---|---|
| `TEXTBOOK` | Kiến thức/dữ liệu từ SGK | Tên sách, trang/hình |
| `EMPIRICAL` | Thực nghiệm | Tác giả, năm, bảng/hình, điều kiện nghiên cứu |
| `ASSUMED` | Giả định minh họa | Ghi rõ mục đích và không diễn giải như thực nghiệm |
| `CALCULATED` | Tính toán | Công thức và dữ liệu đầu vào |
| `UNVERIFIED` | Chưa xác minh | Không dùng làm kết luận khoa học |

## 6. Luồng học tập thống nhất
1. Nêu vấn đề/nhiệm vụ.
2. Hướng dẫn thao tác cần thiết.
3. Học sinh thao tác với biến mô phỏng.
4. Hệ thống cập nhật đồ thị, đối tượng hoặc dữ liệu.
5. Học sinh ghi nhận quan sát.
6. Hệ thống cung cấp câu hỏi phân tích tiếp theo.
7. Sau khi hoàn thành chuỗi nhiệm vụ, hiển thị kiến thức tổng kết.
8. Lưu câu trả lời và kết quả lượt học.

## 7. Trạng thái triển khai V1.1

- **Đã có mã nguồn:** khung website và điều hướng đủ Module A–D; A01, A03, A04, A06; bổ sung A02, A05, A07; bộ máy hàm sinh thái dùng chung; lưu cục bộ và xuất CSV.
- **Đã có kiểm thử logic:** 6 kiểm thử tự động cho hàm mô phỏng và cấu trúc nhiệm vụ Module A.
- **Đã chuẩn bị:** schema SQL, seed nội dung, chính sách RLS, client Supabase tùy chọn và hướng dẫn triển khai.
- **Chưa xác nhận:** cài dependencies/build Vite và kiểm thử trình duyệt do môi trường thực thi không truy cập được npm registry; kết nối Supabase thực tế cần URL + anon key của dự án; deploy cần quyền GitHub/Vercel.

## 8. Ranh giới khoa học của Module A
- A01: một nhân tố; đường cong nhiệt độ giả định.
- A02: nhiều nhân tố; hiển thị phản ứng riêng theo nhiệt độ và độ ẩm, không tự ý nhân/cộng thành một công thức tổng hợp.
- A03: một loài và phân bố sử dụng nguồn sống giả định.
- A04: chồng lấp mô tả; không kết luận cạnh tranh chỉ từ chồng lấp.
- A05: phân bổ tỉ lệ chỉ là cơ chế minh họa thiếu hụt nguồn sống.
- A06: dữ liệu trước/sau giả định; thay đổi cách sử dụng nguồn sống không đồng nghĩa tiến hóa tức thời.
- A07: tình huống vận dụng; yêu cầu học sinh nêu bằng chứng trước khi kết luận quan hệ sinh thái.
