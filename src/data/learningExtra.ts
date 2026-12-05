import type { LearningScript } from '../types';

/**
 * Kịch bản 8 bước cho Module B, C và D.
 * Mỗi kịch bản buộc học sinh thao tác, ghi nhận trước, rồi mới mở phần kiến thức.
 */
export const extraLearningScripts: Record<string, LearningScript> = {
  B01: {
    unitId: 'B01',
    mission:
      'Nhiệm vụ: Phân biệt ba quan hệ hỗ trợ (cộng sinh, hợp tác, hội sinh) bằng số liệu, không dựa vào ký hiệu + hay –.',
    action:
      'Chọn từng quan hệ trong ô “Quan hệ đang mô phỏng”, giữ nguyên cường độ 100%. Với mỗi quan hệ, ghi lại tác động đo được lên A và lên B. Sau đó giảm cường độ xuống 30% và lặp lại.',
    observe: [
      'Đường quần thể của hai loài so với hai đường đối chứng (nét nhạt).',
      'Biểu đồ “Tác động so với đối chứng”: giá trị âm hay dương, ở loài nào.',
      'Chỉ số “Kết quả có khớp mô tả của quan hệ đã chọn?” trong bảng số liệu.',
    ],
    record:
      'Ghi vào bảng: quan hệ – tác động lên A (%) – tác động lên B (%) – có đường đối chứng nằm ở đâu so với đường chính.',
    analyze: [
      'Ở hội sinh, vì sao đường của sinh vật A gần như trùng đường đối chứng trong khi B tăng rõ?',
      'Khi giảm cường độ xuống 30%, quan hệ nào vẫn giữ được lợi ích cho cả hai bên? Điều đó nói gì về mức phụ thuộc?',
      'Có quan hệ nào cho kết quả A tăng và B giảm không? Nếu có, đó có còn là quan hệ hỗ trợ không?',
    ],
    conclude:
      'Tự viết nhận xét: ba quan hệ hỗ trợ khác nhau ở điểm nào về hướng tác động và mức phụ thuộc giữa hai loài.',
    knowledge:
      'Cộng sinh: hai loài sống gắn bó, cùng có lợi và thường không tồn tại được nếu tách rời. Hợp tác: hai loài cùng có lợi nhưng không bắt buộc. Hội sinh: một loài có lợi, loài kia không thay đổi đáng kể. Dấu +/– chỉ là ký hiệu tóm tắt hướng tác động; để kết luận một quan hệ, cần chỉ ra sinh vật tham gia, điều kiện, cơ chế trao đổi và bằng chứng đo được cho từng bên.',
    apply:
      'Một vườn lan treo trên thân cây gỗ lớn trong rừng. Hãy nêu quan hệ, chỉ ra bằng chứng cần thu thập để chứng minh đó là hội sinh chứ không phải kí sinh.',
    hints: [
      'Hãy so sánh đường chính với đường đối chứng của cùng loài, đừng so sánh A với B.',
      'Chú ý trường hợp tác động lên một bên xấp xỉ 0% — đó là dấu hiệu của hội sinh.',
      'Mức phụ thuộc thể hiện ở việc lợi ích còn hay mất khi giảm cường độ tương tác.',
    ],
    minInteractions: 6,
    textbook: 'Sinh học 12 – Kết nối tri thức với cuộc sống, phần quan hệ giữa các loài trong quần xã.',
  },
  B02: {
    unitId: 'B02',
    mission:
      'Nhiệm vụ: Phân biệt cạnh tranh, kí sinh và sinh vật ăn sinh vật bằng cách quan sát hướng tác động và diễn biến thời gian.',
    action:
      'Chọn lần lượt ba quan hệ đối kháng. Với mỗi quan hệ, chạy ở cường độ 60% rồi 160%. Ghi lại tác động lên A và B ở mỗi mức.',
    observe: [
      'Dấu tác động của cả hai bên: cùng âm (cạnh tranh) hay trái dấu (kí sinh, ăn thịt).',
      'Hình dạng đường quần thể: có dao động lệch pha hay không.',
      'Sự khác nhau giữa hai mức cường độ.',
    ],
    record:
      'Lập bảng: quan hệ – dấu tác động A – dấu tác động B – nhận xét về dạng đường (dao động hay không).',
    analyze: [
      'Vì sao cạnh tranh làm cả hai bên bất lợi, còn kí sinh chỉ làm một bên bất lợi?',
      'Ở quan hệ sinh vật ăn sinh vật, đỉnh của vật ăn thịt xuất hiện trước hay sau đỉnh con mồi?',
      'Khi tăng cường độ lên 160%, có trường hợp một loài giảm xuống rất thấp không? Điều đó có nghĩa loài đó bị loại trừ hoàn toàn không?',
    ],
    conclude:
      'Viết nhận xét phân biệt ba quan hệ đối kháng dựa trên hướng tác động và dạng biến động quần thể.',
    knowledge:
      'Cạnh tranh: cả hai loài cùng bị hại khi cùng khai thác nguồn sống giới hạn; mức hại phụ thuộc mức chồng lấp nhu cầu. Kí sinh: vật kí sinh có lợi, vật chủ bị hại nhưng thường không chết ngay, quan hệ kéo dài. Sinh vật ăn sinh vật: vật ăn thịt có lợi, con mồi bị giết và tiêu thụ; hai quần thể thường dao động lệch pha. Mô hình chỉ là công cụ so sánh, không chứng minh quan hệ ngoài thực địa.',
    apply:
      'Trong một ao, hai loài cá cùng ăn động vật phù du; đồng thời một loài cá lớn ăn cả hai loài nhỏ. Hãy tách riêng hai kiểu quan hệ và nêu bằng chứng cần có cho mỗi kiểu.',
    hints: [
      'Hãy đọc dấu của hai cột tác động trước, rồi mới xem dạng đường.',
      'Kí sinh không giết vật chủ ngay nên đường vật chủ thường giảm từ từ.',
      'Dao động lệch pha là dấu hiệu đặc trưng của quan hệ ăn thịt – con mồi.',
    ],
    minInteractions: 6,
  },
  B03: {
    unitId: 'B03',
    mission:
      'Nhiệm vụ: Phân biệt bảy kiểu quan hệ sinh thái, đặc biệt là cặp dễ nhầm: cạnh tranh và ức chế – cảm nhiễm.',
    action:
      'Chọn “Ức chế – cảm nhiễm”, chạy ở cường độ 100%, ghi tác động lên A và B. Sau đó chọn “Cạnh tranh” và lặp lại. Cuối cùng chọn “Hội sinh” để đối chiếu.',
    observe: [
      'Sự khác nhau về tác động lên sinh vật A giữa ức chế – cảm nhiễm và cạnh tranh.',
      'Hướng tác động ở hội sinh so với hai quan hệ trên.',
      'Bảng số liệu: dấu và phần trăm tác động của từng bên.',
    ],
    record:
      'Ghi ba dòng cho ba quan hệ, mỗi dòng gồm: tác động lên A, tác động lên B, kết luận về hướng tác động.',
    analyze: [
      'Vì sao ức chế – cảm nhiễm chỉ làm một bên bị hại trong khi cạnh tranh làm cả hai bên bị hại?',
      'Hội sinh và ức chế – cảm nhiễm đều có một bên gần như không đổi. Khác nhau ở đâu?',
      'Cần bằng chứng gì để chứng minh chất tiết của nấm gây ức chế vi khuẩn, chứ không phải hai bên chỉ cạnh tranh dinh dưỡng?',
    ],
    conclude:
      'Viết nhận xét: tiêu chí nào giúp phân biệt bảy kiểu quan hệ một cách đáng tin cậy nhất.',
    knowledge:
      'Bảy kiểu quan hệ được phân biệt bởi hướng tác động lên từng bên và cơ chế: cộng sinh, hợp tác, hội sinh (hỗ trợ); cạnh tranh, kí sinh, sinh vật ăn sinh vật, ức chế – cảm nhiễm (đối kháng). Ức chế – cảm nhiễm: một bên tiết chất gây hại cho bên kia mà không nhận lợi ích trực tiếp. Cạnh tranh: cả hai bên cùng bị hại do chia sẻ nguồn sống giới hạn. Dấu +/– không đủ để kết luận; cần cơ chế và bằng chứng.',
    apply:
      'Nấm mốc mọc trên đĩa Petri và tạo vòng trong suốt quanh khuẩn lạc vi khuẩn. Hãy nêu quan hệ, mô tả thí nghiệm để loại trừ khả năng chỉ là cạnh tranh dinh dưỡng.',
    hints: [
      'Hãy so sánh cột tác động của sinh vật A ở hai quan hệ.',
      'Một bên “không đổi” có thể là không được lợi (ức chế) hoặc có lợi nhỏ (hội sinh).',
      'Nếu chất tiết là nguyên nhân, dịch lọc vô khuẩn vẫn phải gây ức chế.',
    ],
    minInteractions: 5,
  },
  C01: {
    unitId: 'C01',
    mission:
      'Nhiệm vụ: Mô tả vòng đời bọ rùa sáu đốm và xác định nhiệt độ ảnh hưởng thế nào đến thời gian phát triển.',
    action:
      'Đặt nhiệt độ 20 °C, ghi tổng thời gian vòng đời. Tăng lần lượt lên 25 °C, 30 °C, 34 °C và ghi lại. Sau đó chọn một nhiệt độ và chạy thời gian sinh thái để xem tiến độ vòng đời.',
    observe: [
      'Biểu đồ “Thời gian phát triển của từng giai đoạn”.',
      'Biểu đồ “Tiến độ hoàn thành vòng đời theo ngày”.',
      'Chỉ số tổng thời gian trứng → trưởng thành và giai đoạn dài nhất.',
    ],
    record:
      'Lập bảng: nhiệt độ – tổng thời gian vòng đời – giai đoạn dài nhất. Ghi cả trường hợp vòng đời không hoàn thành.',
    analyze: [
      'Trong khoảng 20–30 °C, tăng nhiệt độ làm thời gian phát triển tăng hay giảm?',
      'Ở 34 °C, vì sao thời gian phát triển không tiếp tục giảm mạnh như ở 30 °C?',
      'Giai đoạn nào chiếm nhiều thời gian nhất, và điều đó có ý nghĩa gì với việc quan sát ngoài đồng?',
    ],
    conclude:
      'Viết nhận xét về quan hệ giữa nhiệt độ và thời gian phát triển của bọ rùa sáu đốm trong phạm vi mô hình.',
    knowledge:
      'Bọ rùa sáu đốm (Menochilus sexmaculatus) phát triển qua trứng → 4 tuổi ấu trùng → nhộng → trưởng thành. Trong khoảng nhiệt độ thuận lợi, nhiệt độ tăng làm rút ngắn thời gian phát triển; vượt khoảng thuận lợi, tốc độ phát triển giảm và tỉ lệ sống giảm. Các giá trị trong mô hình là ASSUMED, lấy khoảng tham khảo từ tài liệu; muốn kết luận cho một quần thể cụ thể phải đo lại trong điều kiện của quần thể đó.',
    apply:
      'Một vườn rau ở miền Nam có nhiệt độ trung bình 32 °C. Hãy dự đoán thời gian từ trứng đến trưởng thành so với vườn ở Đà Lạt 20 °C, và nêu hai yếu tố khác cần kiểm tra trước khi kết luận.',
    hints: [
      'Hãy đọc chỉ số tổng thời gian trước, rồi mới so sánh từng giai đoạn.',
      'Hàm đáp ứng nhiệt độ có dạng chuông, nên hai phía của đỉnh đều làm chậm phát triển.',
      'Trứng và nhộng không ăn, nhưng vẫn chiếm thời gian phát triển.',
    ],
    minInteractions: 4,
  },
  C02: {
    unitId: 'C02',
    mission:
      'Nhiệm vụ: So sánh sức ăn giữa các giai đoạn và tính lượng rệp ấu trùng cần để hoàn thành vòng đời.',
    action:
      'Giữ nhiệt độ 27 °C. Chọn lần lượt các giai đoạn và ghi sức ăn mỗi ngày. Sau đó giảm mật độ rệp xuống 20 con/cây và lặp lại để xem sức ăn thay đổi thế nào.',
    observe: [
      'Biểu đồ “Sức ăn mỗi ngày theo giai đoạn”.',
      'Biểu đồ “Tổng lượng rệp tiêu thụ tích luỹ của ấu trùng”.',
      'Chỉ số tổng rệp ấu trùng ăn để hoàn thành 4 tuổi.',
    ],
    record:
      'Bảng: giai đoạn – sức ăn/ngày ở mật độ 120 – sức ăn/ngày ở mật độ 20. Ghi tổng lượng rệp của cả giai đoạn ấu trùng.',
    analyze: [
      'Tuổi 4 ăn gấp bao nhiêu lần tuổi 1? Vì sao có sự khác biệt này?',
      'Khi giảm mật độ rệp, sức ăn giảm ở mọi giai đoạn hay chỉ ở giai đoạn ăn mạnh?',
      'Vì sao trứng và nhộng có sức ăn bằng 0 nhưng vẫn phải tính vào vòng đời?',
    ],
    conclude:
      'Viết nhận xét về phân bố sức ăn giữa các giai đoạn và ý nghĩa của nó với vai trò thiên địch.',
    knowledge:
      'Sức ăn tăng dần theo tuổi ấu trùng và đạt cao nhất ở tuổi 4; trưởng thành ăn đều mỗi ngày. Vì vậy giai đoạn ấu trùng cuối và trưởng thành đóng góp phần lớn lượng rệp bị tiêu thụ. Khi mật độ con mồi thấp, sức ăn bị giới hạn bởi khả năng tìm mồi (phản ứng chức năng), không phải do nhu cầu của bọ rùa.',
    apply:
      'Một vườn bị rệp với mật độ rất thấp. Hãy giải thích vì sao thả bọ rùa lúc này kém hiệu quả hơn so với khi mật độ rệp trung bình, dựa trên biểu đồ phản ứng chức năng.',
    hints: [
      'Hãy so sánh hai cột sức ăn của tuổi 1 và tuổi 4 trước.',
      'Mật độ rệp thấp làm cả sức ăn và hiệu quả tìm mồi giảm.',
      'Tổng tiêu thụ là diện tích dưới đường sức ăn theo thời gian.',
    ],
    minInteractions: 5,
  },
  C03: {
    unitId: 'C03',
    mission:
      'Nhiệm vụ: Xác định điều kiện môi trường và cây chủ ảnh hưởng thế nào đến khả năng tìm và tiêu thụ mồi của bọ rùa.',
    action:
      'Chạy ở độ ẩm 40%, 75% và 95%. Mỗi lần ghi hiệu quả tìm mồi. Sau đó giữ độ ẩm 75%, thay đổi mật độ rệp từ 10 đến 200 con/cây và ghi sức ăn của trưởng thành.',
    observe: [
      'Biểu đồ “Sức ăn thay đổi theo nhiệt độ” (bốn tuổi ấu trùng).',
      'Biểu đồ “Hiệu quả bắt mồi theo mật độ rệp”.',
      'Chỉ số hiệu quả tìm và bắt mồi.',
    ],
    record:
      'Bảng: độ ẩm – hiệu quả tìm mồi; mật độ rệp – sức ăn của trưởng thành. Ghi cả cây chủ đang chọn.',
    analyze: [
      'Đường cong sức ăn theo nhiệt độ có dạng gì? Đỉnh nằm ở khoảng nào?',
      'Khi mật độ rệp tăng gấp đôi, sức ăn có tăng gấp đôi không? Vì sao?',
      'Vì sao độ ẩm ảnh hưởng đến hoạt động tìm mồi nhưng không làm thay đổi thời gian phát triển trong mô hình?',
    ],
    conclude:
      'Viết nhận xét về điều kiện môi trường thuận lợi cho bọ rùa sáu đốm và giới hạn của kết luận này.',
    knowledge:
      'Hoạt động tìm mồi phụ thuộc nhiệt độ, độ ẩm và mật độ con mồi. Sức ăn tăng theo mật độ rệp nhưng bão hoà do thời gian xử lý con mồi (phản ứng chức năng kiểu Holling II). Mô hình không xét kiến bảo vệ rệp, kí sinh và bệnh — đó là các yếu tố có thể làm thay đổi kết quả ngoài thực địa.',
    apply:
      'Hãy đề xuất hai phép đo thực nghiệm để kiểm chứng dự đoán của mô hình về ảnh hưởng của độ ẩm lên hiệu quả tìm mồi, nêu rõ biến độc lập và biến phụ thuộc.',
    hints: [
      'Đọc đỉnh của đường cong trước khi so sánh hai đầu.',
      'Phản ứng chức năng bão hoà vì mỗi con mồi cần thời gian xử lý.',
      'Độ ẩm tác động lên hoạt động, không tác động lên tốc độ phát triển trong mô hình này.',
    ],
    minInteractions: 5,
  },
  D01: {
    unitId: 'D01',
    mission:
      'Nhiệm vụ: Khám phá lưới thức ăn rừng Cát Tiên và xác định vùng sinh cảnh nào chịu ảnh hưởng mạnh nhất khi mùa khô đến.',
    action:
      'Chọn mùa khô và áp lực con người 20%, ghi chỉ số nguồn sống từng vùng. Sau đó chuyển sang mùa mưa và lặp lại. Bật hiển thị liên kết dinh dưỡng trên bản đồ.',
    observe: [
      'Bản đồ 2D: vị trí loài theo vùng sinh cảnh và đường liên kết dinh dưỡng.',
      'Biểu đồ chỉ số nguồn sống theo vùng.',
      'Bảng số liệu: số loài, số liên kết đã xác minh và chưa xác minh.',
    ],
    record:
      'Bảng: vùng sinh cảnh – chỉ số mùa khô – chỉ số mùa mưa – chênh lệch. Ghi tên một liên kết dinh dưỡng đã xác minh và một liên kết chưa xác minh.',
    analyze: [
      'Vùng nào giảm mạnh nhất khi chuyển từ mùa mưa sang mùa khô? Vì sao?',
      'Loài nào xuất hiện ở nhiều vùng nhất trên bản đồ, và điều đó gợi ý gì về phạm vi hoạt động?',
      'Vì sao liên kết “chưa xác minh” không được dùng để khẳng định quan hệ dinh dưỡng?',
    ],
    conclude:
      'Viết nhận xét về cấu trúc lưới thức ăn của Cát Tiên và điểm cần kiểm chứng thêm.',
    knowledge:
      'Rừng thường xanh, trảng cỏ bán ngập, đất ngập nước và suối là các vùng sinh cảnh có mức sẵn có nguồn sống khác nhau. Mùa khô làm giảm nguồn nước, ảnh hưởng mạnh đến vùng đất ngập nước và trảng cỏ. Lưới thức ăn chỉ gồm các liên kết đã được ghi nhận trong tài liệu; liên kết chưa xác minh phải được nêu rõ và không dùng làm dữ kiện.',
    apply:
      'Nếu mực nước Bàu Sấu giảm kéo dài, hãy dự đoán hai hệ quả có thể xảy ra với quần thể cá sấu Xiêm và giải thích cơ sở dự đoán.',
    hints: [
      'So sánh chênh lệch giữa hai mùa ở từng vùng, đừng chỉ nhìn giá trị tuyệt đối.',
      'Vùng có lượng nước đặc trưng thấp sẽ chịu ảnh hưởng mạnh hơn.',
      'Liên kết chưa xác minh được tô màu khác trên bản đồ.',
    ],
    minInteractions: 4,
  },
  D02: {
    unitId: 'D02',
    mission:
      'Nhiệm vụ: Phân tích lưới thức ăn đồng cỏ Serengeti và giải thích vai trò của vùng nước trong mùa khô.',
    action:
      'Chạy mùa khô với áp lực 10%, sau đó tăng áp lực lên 70%. Ghi chỉ số nguồn sống từng vùng ở hai lần chạy và quan sát đường di chuyển của các loài.',
    observe: [
      'Bản đồ: đường di chuyển của linh dương đầu bò, ngựa vằn và sư tử.',
      'Biểu đồ chỉ số nguồn sống theo vùng.',
      'Bảng số liệu: số liên kết theo kiểu quan hệ.',
    ],
    record:
      'Bảng: vùng – chỉ số ở áp lực 10% – chỉ số ở áp lực 70%. Ghi nhận xét về vùng sông.',
    analyze: [
      'Vì sao vùng sông và vùng nước trở nên quan trọng hơn khi mùa khô kéo dài?',
      'Sư tử và linh cẩu cùng ăn linh dương đầu bò. Đây là loại quan hệ gì giữa sư tử và linh cẩu?',
      'Khi áp lực con người tăng, vùng nào mất nguồn sống nhanh nhất?',
    ],
    conclude:
      'Viết nhận xét về vai trò của nguồn nước và các mắt lưới chính trong hệ sinh thái Serengeti.',
    knowledge:
      'Đồng cỏ Serengeti vận hành theo mùa mưa: thú ăn cỏ di cư theo cỏ non và nước. Sư tử và linh cẩu vừa săn cùng con mồi vừa cạnh tranh và ăn xác lẫn nhau, nên tồn tại đồng thời hai kiểu quan hệ. Nguồn nước là yếu tố giới hạn vào mùa khô, quyết định phân bố của nhiều loài.',
    apply:
      'Hãy đề xuất một biện pháp bảo tồn cho Serengeti dựa trên vai trò của hành lang di cư, và nêu chỉ số dùng để đánh giá hiệu quả.',
    hints: [
      'Chú ý vùng có lượng nước thấp nhất khi mùa khô.',
      'Hai loài cùng dùng một con mồi vừa cạnh tranh vừa có thể ăn xác của nhau.',
      'Áp lực con người tác động lên mọi vùng nhưng mức mất khác nhau.',
    ],
    minInteractions: 4,
  },
  D03: {
    unitId: 'D03',
    mission:
      'Nhiệm vụ: Khám phá chuỗi dinh dưỡng rừng ngập mặn Cần Giờ và vai trò của mùn bã đước.',
    action:
      'Chạy mùa mưa và mùa khô, ghi chỉ số nguồn sống của rừng đước và bãi bùn. Bật liên kết dinh dưỡng và chọn nhóm “Sinh vật phân giải / ăn mùn” để xem riêng.',
    observe: [
      'Liên kết phân giải từ lá đước sang tôm và sinh vật đáy.',
      'Biểu đồ số loài theo nhóm dinh dưỡng.',
      'Bảng số liệu: số liên kết đã xác minh và chưa xác minh.',
    ],
    record:
      'Ghi chuỗi: đước → ? → ? → ? và đánh dấu mắt lưới nào là sinh vật phân giải.',
    analyze: [
      'Vì sao mùn bã từ lá đước được coi là điểm khởi đầu của chuỗi dinh dưỡng, không phải là “rác”?',
      'Khỉ đuôi dài ăn cua — đây là quan hệ gì và thuộc nhóm dinh dưỡng nào?',
      'Có liên kết nào chưa xác minh trên bản đồ? Vì sao không nên dùng nó để kết luận?',
    ],
    conclude:
      'Viết nhận xét về vai trò của sinh vật phân giải và mùn bã trong hệ sinh thái rừng ngập mặn.',
    knowledge:
      'Rừng ngập mặn có năng suất sơ cấp cao; lá rụng được vi sinh vật và giáp xác phân giải thành mùn bã, nuôi tôm, cua và cá. Vì vậy sinh vật phân giải giữ vai trò then chốt trong dòng năng lượng. Nhiều liên kết giữa các loài chưa được định lượng tại Cần Giờ nên phải giữ nhãn chưa xác minh.',
    apply:
      'Nêu hai hệ quả có thể xảy ra nếu rừng đước bị chặt để làm ao nuôi, dựa trên vai trò của mùn bã đước.',
    hints: [
      'Bắt đầu từ lá đước rụng, không phải từ con vật lớn.',
      'Nhóm dinh dưỡng “ăn mùn” gồm cả tôm và sinh vật đáy.',
      'Liên kết chưa xác minh được vẽ nét đứt trên bản đồ.',
    ],
    minInteractions: 4,
  },
  D04: {
    unitId: 'D04',
    mission:
      'Nhiệm vụ: Phân tích lưới thức ăn rừng Białowieża và tác động của sói lên quần thể hươu đỏ.',
    action:
      'Chạy mùa khô và mùa mưa (tương ứng đông và hè trong mô hình), ghi chỉ số nguồn sống của rừng nguyên sinh và đồng cỏ. Sau đó bật hiển thị liên kết và quan sát đường đi của sói và hươu.',
    observe: [
      'Liên kết săn mồi từ sói sang hươu đỏ và từ linh miêu sang hươu non.',
      'Biểu đồ số loài theo vùng sinh cảnh.',
      'Bảng số liệu: số loài, số liên kết đã xác minh.',
    ],
    record:
      'Ghi ba mắt lưới chính của hệ sinh thái và nhãn trạng thái dữ liệu của từng mắt lưới.',
    analyze: [
      'Vì sao gỗ mục và cây chết lại quan trọng với gõ kiến và nấm phân giải?',
      'Sói và linh miêu cùng ăn hươu. Chúng có cạnh tranh hoàn toàn không? Cần bằng chứng gì?',
      'Nếu sói giảm mạnh, hươu đỏ có thể tăng. Hãy nêu hai hệ quả có thể xảy ra với thực vật.',
    ],
    conclude:
      'Viết nhận xét về vai trò của thú ăn thịt đầu bảng và của gỗ mục trong rừng ôn đới.',
    knowledge:
      'Rừng Białowieża là rừng hỗn hợp ôn đới có nhiều gỗ chết, tạo sinh cảnh cho nấm, mối và côn trùng phân giải — nhóm này trả khoáng cho đất. Sói là thú ăn thịt đầu bảng, ảnh hưởng đến số lượng và hành vi kiếm ăn của hươu, từ đó ảnh hưởng gián tiếp đến thảm thực vật. Đây là tác động có điều kiện, không phải quy luật tuyệt đối cho mọi khu rừng.',
    apply:
      'Hãy thiết kế một kế hoạch quan sát để kiểm chứng giả thuyết “sói làm hươu thay đổi nơi kiếm ăn”, nêu rõ thời điểm và số lần quan sát.',
    hints: [
      'Bắt đầu từ nhóm sinh vật phân giải gỗ mục.',
      'Hai loài cùng ăn một con mồi nhưng mức sử dụng có thể khác nhau.',
      'Thú ăn thịt đầu bảng tác động qua con mồi, nên hệ quả với thực vật là gián tiếp.',
    ],
    minInteractions: 4,
  },
};
