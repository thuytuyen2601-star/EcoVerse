# EcoVerse – Báo cáo kiểm thử Giai đoạn 4, 5 & 6

- Bản triển khai: https://phjg19gx38.dev.ap-jt.com
- Nhánh: `appjet` · Build: `build-1796455989323-70b38c4a` (ready, HTTP 200, 3 lần dò liên tiếp)
- Kiểm thử tự động: `npm run build` (tsc + vite) và `npm test` → **42/42 PASS**
- Kiểm thử giao diện: 10 bước trình duyệt trên bản đã triển khai (điều hướng trang, tạo bản sao lưu) → PASS, không có lỗi console/trang/mạng
- Bảo mật phụ thuộc: OSV-Scanner 2.7.0, 159 gói, **0 phát hiện** high/critical

## 1. Module B – Quan hệ sinh thái

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Đủ 8 quan hệ (cộng sinh, hợp tác, hội sinh, cạnh tranh, kí sinh, ăn thịt, ức chế – cảm nhiễm) | PASS | `src/data/interactions.ts`, `InteractionCard` hiển thị 7 trường: sinh vật tham gia, điều kiện, cách thức, tác động từng bên, kết quả quan sát, nhiệm vụ phân biệt |
| Không thay tương tác bằng dấu +/− | PASS | Dấu chỉ là nhãn phụ; mỗi quan hệ có mô tả cơ chế và tác động riêng |
| Nhiệm vụ phân biệt + gợi ý theo mức | PASS | `learningScripts['B01'..'B03']` (8 bước) |
| Chọn quan hệ trực tiếp trong mô phỏng | PASS | `interactionControls()` trong `src/modules/ModuleExplorer.tsx` |

## 2. Module C – Bọ rùa sáu đốm

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Vòng đời 4 giai đoạn, hình thái, thức ăn, cây chủ | PASS | `src/data/ladybird.ts`, `LifeCycleView` |
| So sánh sức ăn giữa các giai đoạn | PASS | Bảng dữ liệu + biểu đồ có nhãn trạng thái |
| Nguồn trích dẫn kèm điều kiện và phạm vi áp dụng | PASS | `SourceRef.conditions`, `.scope`, `.caveat` |
| Không khẳng định một thí nghiệm là quy luật chung | PASS | Ghi chú phạm vi trong thẻ nguồn |

## 3. Module D – Bản đồ hệ sinh thái 2D

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| 4 hệ sinh thái: Cát Tiên, Serengeti, Cần Giờ, Białowieża | PASS | `src/data/ecosystems.ts` |
| Vùng sinh cảnh, loài, chuỗi dinh dưỡng, di chuyển | PASS | `EcosystemMap` (SVG tương tác, chọn loài, lọc nhóm dinh dưỡng) |
| Nhiệm vụ khám phá + bảng dữ liệu vùng | PASS | `learningScripts['D01'..'D04']`, bảng nguồn sống theo vùng |

## 4. Lưu trữ, đồng bộ, phiên bản, sao lưu, chia sẻ, phân quyền

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Lưu lâu dài + tự động lưu có trạng thái (đang lưu / đã lưu / lỗi) | PASS | `createAutosave` + `saveWorkspace`; kiểm thử "tự động lưu phát trạng thái đang lưu rồi đã lưu" |
| Không ghi đè dữ liệu mới bằng dữ liệu cũ | PASS | `savedAt`/`updated_at` so sánh trong `saveWorkspace` |
| Xử lý mất kết nối | PASS | Trạng thái `offline`, giữ dữ liệu cục bộ |
| Lịch sử phiên bản: người sửa, thời gian, xem lại, so sánh, khôi phục | PASS | `compareVersions`, trang `#/versions` |
| Sao lưu thủ công + tải về + khôi phục + kiểm tra toàn vẹn | PASS | `createBackup`/`verifyBackup`/`restoreBackup`; kiểm thử chặn bản sao lưu bị sửa |
| Sao lưu tự động theo lịch | PASS (logic) | Tùy chọn "tự động sao lưu mỗi 24 giờ" trong `#/backup` |
| Chia sẻ: công khai / chỉ người có liên kết / chỉ người được mời, quyền xem – sao chép – chỉnh sửa, thu hồi | PASS | `effectiveAccess`, `revokeShare`, trang `#/share`; 3 kiểm thử tương ứng |
| RLS 4 vai trò ở phía database, không lộ service_role | PASS (mã) / NOT TESTED (live) | `supabase/policies.sql`; chưa có dự án Supabase được cấu hình nên chưa chạy RLS thật |
| Đồng bộ nhiều thiết bị | NOT TESTED (live) | Cần `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`; hiện chạy chế độ cục bộ |
| Supabase Auth | NOT TESTED (live) | Như trên; UI cho phép chọn vai trò dự phòng để trình diễn |

## 5. Hệ thống trang

| Trang | Đường dẫn | Kết quả |
| --- | --- | --- |
| Trang chủ | `#/home` | PASS |
| Giới thiệu EcoVerse | `#/about` | PASS |
| Danh sách mô-đun | `#/modules` | PASS (kiểm tra trình duyệt) |
| Giới thiệu mô-đun | `#/module/A` | PASS |
| Mô phỏng | `#/lab` | PASS (kiểm tra trình duyệt) |
| Nhiệm vụ học tập | `#/tasks` | PASS |
| Kết quả | `#/results` | PASS |
| Tài khoản | `#/account` | PASS |
| Quản lý lớp học | `#/classes` | PASS (giáo viên/quản trị) |
| Quản trị | `#/admin` | PASS (quản trị) |
| Quản lý dữ liệu khoa học | `#/science` | PASS (giáo viên/quản trị) |
| Lịch sử phiên bản | `#/versions` | PASS |
| Sao lưu và khôi phục | `#/backup` | PASS (kiểm tra trình duyệt: tạo bản sao lưu) |
| Chia sẻ nội dung | `#/share` | PASS (kiểm tra trình duyệt) |

## 6. Cơ sở dữ liệu

`supabase/schema.sql` tạo **22 bảng** (18 bảng gốc + `workspaces`, `workspace_versions`, `workspace_backups`, `share_links`), `supabase/policies.sql` bật RLS cho dữ liệu người học, phiên bản, sao lưu, chia sẻ và Storage bucket `ecoverse-assets`.

## 7. Việc còn lại để chạy đầy đủ chế độ Supabase

1. Tạo dự án Supabase, chạy lần lượt `supabase/schema.sql`, `supabase/policies.sql`, `supabase/seed.sql`.
2. Thêm biến môi trường `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` (Settings → Environment variables) rồi triển khai lại.
3. Kiểm thử RLS bằng 4 tài khoản mẫu (khách, học sinh, giáo viên, quản trị viên).
