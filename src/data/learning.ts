import { extraLearningScripts } from './learningExtra';
import type { LearningScript } from '../types';

/**
 * Tiến trình học tập 8 bước cho từng bài của Module A.
 * Mỗi bước giữ đúng vai trò: Nhiệm vụ → Thao tác → Quan sát → Ghi nhận →
 * Phân tích → Rút ra nhận xét → Hình thành kiến thức → Vận dụng.
 * Trường `knowledge` chỉ được hiển thị sau khi học sinh hoàn thành phần
 * ghi nhận, phân tích và rút ra nhận xét (xem src/engine/progress.ts).
 */
export const learningScripts: Record<string, LearningScript> = {
  A01: {
    unitId: 'A01',
    mission:
      'Xác định khoảng nhiệt độ mà mỗi loài minh hoạ có thể tồn tại và vùng thuận lợi nhất của loài đó trong mô hình.',
    action:
      'Chọn lần lượt ba loài (ưa lạnh, ôn hoà, ưa ấm). Với mỗi loài, kéo nhiệt độ qua ít nhất ba mức: dưới 10 °C, quanh 20 °C và trên 30 °C.',
    observe: [
      'Vị trí đỉnh đường cong thay đổi thế nào khi đổi loài?',
      'Giá trị “Mức độ phù hợp” thay đổi ra sao tại mỗi nhiệt độ em vừa thử?',
      'Hai phía của đỉnh: mức phù hợp giảm nhanh hay chậm?',
    ],
    record:
      'Ghi lại theo mẫu: loài – nhiệt độ – mức phù hợp cho ít nhất ba lần thử, kèm nhận xét đỉnh đường cong nằm ở đâu.',
    analyze: [
      'Vì sao không thể mô tả ổ sinh thái của một loài chỉ bằng một giá trị nhiệt độ duy nhất?',
      'Đường cong có đối xứng hoàn hảo không? Điều đó nói gì về giới hạn sinh thái?',
    ],
    conclude: 'Phát biểu bằng lời của em: ổ sinh thái theo một nhân tố là gì?',
    knowledge:
      'Ổ sinh thái theo một nhân tố là khoảng giá trị của nhân tố đó mà sinh vật có thể tồn tại và phát triển; trong khoảng này có vùng thuận lợi (đỉnh phản ứng) và các vùng kém thuận lợi ở hai phía. Đường cong trong mô phỏng là mô hình giảng dạy (CALCULATED từ tham số ASSUMED), không phải giới hạn thực nghiệm của một loài cụ thể.',
    apply:
      'Chọn một loài cây em biết. Nêu hai nhân tố sinh thái khác (ngoài nhiệt độ) có thể tạo nên ổ sinh thái của loài đó và cách em sẽ kiểm chứng.',
    hints: [
      'Bắt đầu bằng việc so sánh ba loài ở cùng một nhiệt độ.',
      'Chú ý khoảng cách từ giá trị đang xét tới đỉnh đường cong: càng xa đỉnh, mức phù hợp càng thấp.',
      'Đỉnh đường cong nằm tại nhiệt độ tối ưu của loài; hai phía đỉnh là hai vùng kém thuận lợi và có thể không đối xứng.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: khái niệm ổ sinh thái, giới hạn sinh thái.',
  },
  A02: {
    unitId: 'A02',
    mission:
      'Chứng minh rằng một nhân tố duy nhất chưa đủ mô tả ổ sinh thái: tìm một tổ hợp nhiệt độ – độ ẩm cho mức phù hợp cao và một tổ hợp cho mức phù hợp thấp.',
    action:
      'Giữ độ ẩm cố định và thay đổi nhiệt độ; sau đó giữ nhiệt độ cố định và thay đổi độ ẩm. Ghi lại hai tổ hợp có kết quả khác nhau rõ rệt.',
    observe: [
      'Mỗi nhân tố làm đường cong thay đổi theo hướng nào?',
      'Hai tổ hợp cùng nhiệt độ nhưng khác độ ẩm cho kết quả giống hay khác nhau?',
      'Mức phù hợp tổ hợp được lấy theo quy tắc nào?',
    ],
    record:
      'Ghi hai tổ hợp (nhiệt độ, độ ẩm), giá trị phù hợp theo từng nhân tố và mức phù hợp tổ hợp ở mỗi tổ hợp.',
    analyze: [
      'Vì sao một điều kiện thuận lợi theo nhân tố này chưa bảo đảm thuận lợi khi xét đồng thời nhân tố khác?',
      'Nếu chỉ khảo sát nhiệt độ, em sẽ bỏ sót điều gì về ổ sinh thái của loài?',
    ],
    conclude: 'Vì sao cần xem xét nhiều nhân tố khi mô tả ổ sinh thái của một loài?',
    knowledge:
      'Ổ sinh thái tổng thể là tổ hợp các giới hạn sinh thái theo nhiều nhân tố cùng tác động. Một điều kiện thuận lợi theo nhân tố này không bảo đảm thuận lợi khi xét đồng thời nhân tố khác. Mô phỏng dùng quy tắc lấy mức thấp hơn của hai phản ứng (CALCULATED) để minh hoạ nguyên tắc, không phải mô hình định lượng đã kiểm chứng.',
    apply:
      'Trong một vườn ươm, cây con chết dù nhiệt độ rất phù hợp. Nêu hai nhân tố khác cần kiểm tra và cách em thu số liệu để kiểm chứng.',
    hints: [
      'Thay đổi từng thanh trượt một để tách riêng tác động của mỗi nhân tố.',
      'So sánh hai tổ hợp chỉ khác nhau ở một nhân tố.',
      'Quy tắc “lấy mức thấp hơn” nghĩa là nhân tố bất lợi nhất quyết định mức phù hợp tổ hợp.',
    ],
    minInteractions: 4,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: ổ sinh thái tổng thể, tác động đồng thời của các nhân tố.',
  },
  A03: {
    unitId: 'A03',
    mission:
      'Mô tả cách một loài sử dụng các nhóm nguồn sống: nhóm nào dùng nhiều nhất, nhóm nào ít nhất và độ rộng phổ sử dụng.',
    action:
      'Chọn từng nhóm nguồn sống và thay đổi độ tập trung sử dụng ít nhất ba mức (rộng → hẹp). Theo dõi nhóm có giá trị cao nhất.',
    observe: [
      'Giá trị tại nhóm đang chọn thay đổi thế nào khi tăng độ tập trung?',
      'Nhóm nào luôn được sử dụng nhiều nhất?',
      'Tổng mức sử dụng có vượt quá 100% không?',
    ],
    record:
      'Ghi lại nhóm sử dụng nhiều nhất, nhóm ít nhất và giá trị tương ứng ở hai mức độ tập trung khác nhau.',
    analyze: [
      'Đường cong sử dụng nguồn sống cho biết điều gì về ổ sinh thái của loài?',
      'Khi độ tập trung tăng, phổ sử dụng rộng ra hay hẹp lại?',
    ],
    conclude: 'Nêu nhận xét của em về mối liên hệ giữa cách sử dụng nguồn sống và độ rộng ổ sinh thái.',
    knowledge:
      'Đường cong sử dụng nguồn sống mô tả mức khai thác các nhóm tài nguyên khác nhau. Độ tập trung càng cao thì phổ sử dụng càng hẹp, tương ứng ổ sinh thái hẹp hơn theo chiều nguồn sống. Giá trị được tính từ bộ số liệu giả định (ASSUMED → CALCULATED).',
    apply:
      'Một loài chim ăn hạt có phổ thức ăn hẹp và một loài ăn tạp có phổ rộng. Loài nào dễ bị ảnh hưởng khi nguồn hạt chính mất đi? Vì sao?',
    hints: [
      'Đọc tên hai trục trước, sau đó so sánh độ cao các điểm dữ liệu.',
      'So sánh giá trị tại từng nhóm, không chỉ nhìn hình dạng tổng thể.',
      'Tổng các giá trị được chuẩn hoá theo trung bình; khi độ tập trung tăng, các nhóm lân cận giảm để nhường cho nhóm trung tâm.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: ổ sinh thái và sự phân hoá theo nguồn sống.',
  },
  A04: {
    unitId: 'A04',
    mission:
      'Đo mức chồng lấp ổ sinh thái giữa hai loài và xác định khi nào được phép kết luận cạnh tranh.',
    action:
      'Thay đổi độ rộng ổ của từng loài và ghi lại mức chồng lấp; sau đó kiểm tra ba điều kiện bằng chứng trong bảng điều khiển.',
    observe: [
      'Mức chồng lấp thay đổi thế nào khi hai ổ rộng ra?',
      'Số nhóm nguồn sống dùng chung thay đổi ra sao?',
      'Khi chưa đủ bằng chứng, hệ thống cho phép kết luận gì?',
    ],
    record:
      'Ghi mức chồng lấp ở ít nhất hai cấu hình độ rộng khác nhau, số nhóm dùng chung và trạng thái ba điều kiện bằng chứng.',
    analyze: [
      'Chồng lấp cao có chứng minh hai loài đang cạnh tranh không? Vì sao?',
      'Ba điều kiện nào cần có để xem xét kết luận cạnh tranh?',
    ],
    conclude: 'Phân biệt sự chồng lấp ổ sinh thái với quan hệ cạnh tranh bằng lời của em.',
    knowledge:
      'Chồng lấp ổ sinh thái là chỉ số mô tả phần nguồn sống hai loài cùng sử dụng; nó không tự động chứng minh cạnh tranh. Muốn kết luận cạnh tranh cần: nguồn sống chung bị giới hạn, cả hai loài cùng khai thác, và có bằng chứng tác động bất lợi lên nhau. Không dùng một ngưỡng chồng lấp tuỳ ý để kết luận loài này loại trừ loài kia.',
    apply:
      'Hai loài thằn lằn cùng ăn côn trùng trong một khu vườn. Em sẽ thu những bằng chứng nào để xác định chúng có cạnh tranh hay chỉ cùng sử dụng nguồn sống?',
    hints: [
      'Quan sát chú giải và đối chiếu từng nhóm trên trục hoành.',
      'Tìm các nhóm mà cả hai đường cong đều có giá trị lớn hơn 0.',
      'Chồng lấp chỉ là dấu hiệu tiềm năng; hãy kiểm tra nguồn sống có giới hạn và tác động bất lợi.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: sự chồng lấp ổ sinh thái và cạnh tranh.',
  },
  A05: {
    unitId: 'A05',
    mission:
      'Xác định khi nào nguồn sống trở nên giới hạn và theo dõi quần thể hai loài thay đổi qua các thế hệ.',
    action:
      'Đặt nguồn sống ở mức thấp sao cho tổng nhu cầu vượt nguồn cung, chạy thời gian sinh thái ít nhất 6 thế hệ. Sau đó tăng nguồn sống và chạy lại.',
    observe: [
      'Phần nhu cầu được đáp ứng của mỗi loài thay đổi thế nào từ thế hệ đầu đến sau 6 thế hệ?',
      'Tổng phân bổ có vượt nguồn sống không?',
      'Đường quần thể thay đổi khác nhau thế nào giữa hai lần chạy?',
    ],
    record:
      'Ghi lại nguồn sống, kích thước ban đầu của hai quần thể, số thế hệ đã chạy và nhận xét về phần nhu cầu được đáp ứng.',
    analyze: [
      'Cạnh tranh xảy ra khi nào trong mô hình này?',
      'Vì sao kết quả phụ thuộc quy tắc phân bổ của mô hình chứ không phải quy luật tự nhiên?',
    ],
    conclude: 'Nêu điều kiện để cạnh tranh nguồn sống có thể xảy ra và giới hạn của mô hình.',
    knowledge:
      'Cạnh tranh nguồn sống xảy ra khi các sinh vật cùng sử dụng một nguồn sống bị giới hạn và việc khai thác của bên này gây bất lợi cho bên kia. Mô phỏng dùng quy tắc phân bổ theo tỉ lệ nhu cầu và tăng trưởng theo thế hệ (CALCULATED) để minh hoạ; đây không phải dự đoán loài nào bị loại trừ ngoài tự nhiên.',
    apply:
      'Một hồ nuôi hai loài cá cùng ăn động vật phù du. Nêu hai cách quản lý để giảm cạnh tranh và bằng chứng cần theo dõi để đánh giá hiệu quả.',
    hints: [
      'Cộng nhu cầu của hai loài rồi so sánh với lượng nguồn sống có sẵn.',
      'Theo dõi lượng được đáp ứng và lượng nhu cầu chưa được đáp ứng của từng loài.',
      'Tổng phân bổ không vượt nguồn sống; khi thiếu hụt, cả hai loài đều nhận ít hơn nhu cầu theo cùng một tỉ lệ trong mô hình.',
    ],
    minInteractions: 4,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: cạnh tranh khác loài khi nguồn sống giới hạn.',
  },
  A06: {
    unitId: 'A06',
    mission:
      'So sánh phân bố sử dụng thức ăn của hai loài trước và sau khi loài II thay đổi cách khai thác; đo mức chồng lấp trước – sau.',
    action:
      'Đọc biểu đồ “Trước thay đổi”, sau đó chạy thời gian sinh thái để xem biểu đồ “Sau thay đổi”. Ghi lại giá trị của loài II tại nhóm “Rất nhỏ” và “Trung bình” ở cả hai trạng thái.',
    observe: [
      'Hai biểu đồ có cùng nhóm kích thước, cùng thang đo và cùng chú giải không?',
      'Nhóm nào loài II tăng mức sử dụng, nhóm nào giảm?',
      'Mức chồng lấp thay đổi bao nhiêu?',
    ],
    record:
      'Ghi giá trị của loài II tại từng nhóm kích thước ở trạng thái trước và sau, kèm mức chồng lấp đo được.',
    analyze: [
      'Sự thay đổi cách sử dụng thức ăn làm giảm chồng lấp rõ nhất ở nhóm nào?',
      'Thay đổi này là hành vi tức thời, phân hoá ổ sinh thái hay biến đổi qua nhiều thế hệ? Cần bằng chứng gì để nói tới tiến hoá?',
    ],
    conclude: 'Nhận xét về quan hệ giữa phân hoá ổ sinh thái và khả năng cùng tồn tại của hai loài.',
    knowledge:
      'Dữ liệu kiểm tra (ASSUMED) theo Hình 26.6 SGK: Loài I [10, 25, 45, 15, 5]; Loài II trước thay đổi [12, 24, 42, 18, 4]; Loài II sau thay đổi [35, 30, 20, 10, 5]. Loài II chuyển sang dùng nhiều thức ăn rất nhỏ, giảm nhóm trung bình nên chồng lấp giảm. Phân hoá ổ sinh thái có thể giúp các loài cùng tồn tại. Thay đổi cách sử dụng nguồn sống không đồng nghĩa với tiến hoá: hành vi có thể thay đổi ngay trong đời cá thể, còn biến đổi di truyền phải được chứng minh qua nhiều thế hệ.',
    apply:
      'Nêu một ví dụ em biết về hai loài cùng môi trường nhưng khai thác nguồn sống khác nhau, và một bằng chứng cần có trước khi nói chúng đã tiến hoá để phân hoá ổ sinh thái.',
    hints: [
      'Kiểm tra ba yếu tố trước khi so sánh: nhóm dữ liệu, thang đo và chú giải.',
      'Đối chiếu chiều cao hai đường tại từng nhóm kích thước.',
      'Loài II tăng mạnh ở nhóm rất nhỏ, giảm ở nhóm trung bình; chồng lấp với loài I vì thế giảm dần theo thế hệ.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: Hình 26.6 về phân hoá ổ sinh thái.',
  },
  A07: {
    unitId: 'A07',
    mission:
      'Hệ thống hoá kiến thức về ổ sinh thái và vận dụng vào tình huống hai loài chim cùng kiếm ăn trên một cây.',
    action:
      'Thử hai cách khai thác (cùng vị trí / phân tách) và bật tắt tình huống khan hiếm thức ăn. Ghi lại mức chồng lấp trong mỗi lần thử.',
    observe: [
      'Mức chồng lấp khác nhau thế nào giữa hai cách khai thác?',
      'Khi thức ăn khan hiếm, kết luận nào được phép?',
      'Điều gì còn thiếu để kết luận cạnh tranh thực tế?',
    ],
    record: 'Ghi mức chồng lấp và kết luận được phép ở hai tình huống cùng vị trí và phân tách.',
    analyze: [
      'Vì sao không thể kết luận cạnh tranh chỉ từ mức chồng lấp?',
      'Ba bằng chứng nào cần thu thập để có thể kết luận hai loài đang cạnh tranh?',
    ],
    conclude:
      'Tóm tắt trong 3–4 câu: ổ sinh thái là gì, chồng lấp nghĩa là gì, khi nào có cạnh tranh và phân hoá ổ sinh thái có vai trò gì.',
    knowledge:
      'Tổng hợp: ổ sinh thái là tổ hợp giới hạn sinh thái và cách sử dụng nguồn sống của loài. Chồng lấp ổ sinh thái chỉ ra tiềm năng sử dụng chung; cạnh tranh cần nguồn sống giới hạn và tác động bất lợi lên nhau. Phân hoá ổ sinh thái — do thay đổi hành vi, phân bố hoặc biến đổi qua nhiều thế hệ — có thể giảm chồng lấp và giúp các loài cùng tồn tại.',
    apply:
      'Đề xuất một bằng chứng cần thu thập trước khi kết luận hai loài chim trong tình huống này đang cạnh tranh hoặc đã phân hoá ổ sinh thái.',
    hints: [
      'Xác định điểm giống và khác nhau trong cách hai loài khai thác nguồn sống.',
      'Xem xét đồng thời vị trí kiếm ăn và mức độ khan hiếm của thức ăn.',
      'Chồng lấp thấp gợi ý phân hoá ổ sinh thái; muốn nói tới cạnh tranh cần bằng chứng về tác động bất lợi lên khả năng khai thác của loài kia.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức: tổng hợp chương quần xã sinh vật.',
  },
};

// Kịch bản của Module B, C, D được gộp vào cùng bản đồ kịch bản.
Object.assign(learningScripts, extraLearningScripts);
