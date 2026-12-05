import { extraLearningScripts } from './learningExtra';
import type { LearningScript } from '../types';

/**
 * Tiến trình học tập của Module A sau khi gộp còn ba bài: A01, A02, A03.
 *
 * - A01 gộp nội dung "ổ sinh thái theo một nhân tố" và "ổ sinh thái chung từ
 *   nhiều nhân tố" (A01 + A02 cũ).
 * - A02 gộp A03–A06 cũ thành chuỗi bốn nhiệm vụ nối tiếp, khai báo trong
 *   trường `tasks` (xem src/components/NicheOverlapLesson.tsx).
 * - A03 gộp A07 cũ với ví dụ bọ rùa sáu đốm (Menochilus sexmaculatus) theo
 *   SGK Sinh học 12 – Kết nối tri thức.
 *
 * Trường `knowledge` chỉ được hiển thị sau khi học sinh hoàn thành phần ghi
 * nhận, phân tích và rút ra nhận xét (xem src/engine/progress.ts).
 */
export const learningScripts: Record<string, LearningScript> = {
  A01: {
    unitId: 'A01',
    mission:
      'Khám phá ổ sinh thái của một loài: tìm vùng thuận lợi theo một nhân tố sinh thái, sau đó xem ổ sinh thái chung hình thành khi nhiều nhân tố cùng tác động.',
    action:
      'Chọn loài minh hoạ, thay đổi nhiệt độ và độ ẩm, rồi đối chiếu đường cong phản ứng riêng theo nhiệt độ với đường cong ổ sinh thái chung.',
    observe: [
      'Mỗi nhân tố sinh thái cho một đường cong phản ứng có giá trị tối ưu và hai phía giảm dần.',
      'Khi thêm nhân tố thứ hai, vùng phù hợp chung hẹp hơn vùng phù hợp riêng của từng nhân tố.',
      'Mức phù hợp chung bị chặn bởi nhân tố bất lợi nhất tại điểm đang xét.',
    ],
    record:
      'Ghi lại khoảng nhiệt độ mà mức phù hợp chung còn cao, và nhân tố nào đang giới hạn ổ sinh thái ở điểm em chọn.',
    analyze: [
      'Vì sao ổ sinh thái chung của một loài không thể rộng hơn ổ sinh thái theo từng nhân tố riêng lẻ?',
      'Nếu độ ẩm nằm ngoài vùng thuận lợi thì mức phù hợp chung thay đổi thế nào khi nhiệt độ vẫn ở mức tối ưu?',
      'Một loài có thể sống ở nơi có nhiệt độ thuận lợi nhưng độ ẩm hoàn toàn bất lợi hay không? Vì sao?',
    ],
    conclude:
      'Phát biểu nhận xét của em về quan hệ giữa ổ sinh thái theo một nhân tố và ổ sinh thái chung của loài.',
    knowledge:
      'Ổ sinh thái của một loài là tổ hợp các giới hạn sinh thái theo mọi nhân tố của môi trường. Khi chỉ xét một nhân tố, ta thấy một khoảng thuận lợi riêng; khi xét đồng thời nhiều nhân tố, vùng tồn tại thực tế bị thu hẹp bởi nhân tố bất lợi nhất. Vì vậy không thể suy ra ổ sinh thái chung chỉ từ một nhân tố, và cũng không thể kết luận về cạnh tranh chỉ từ việc hai loài cùng có mặt ở một nơi.',
    apply:
      'Chọn một loài cây trồng ở địa phương và liệt kê ba nhân tố sinh thái có thể trở thành nhân tố giới hạn của loài đó trong mùa khô.',
    hints: [
      'Đọc giá trị mức phù hợp tại đúng vị trí con trỏ của nhân tố đang xét.',
      'So sánh đường cong phản ứng riêng theo nhiệt độ với đường cong ổ sinh thái chung.',
      'Nhân tố có mức phù hợp thấp hơn chính là nhân tố đang giới hạn.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức với cuộc sống, Bài 26 – Ổ sinh thái.',
  },

  A02: {
    unitId: 'A02',
    mission:
      'Đi qua bốn nhiệm vụ nối tiếp để phân biệt chồng lấp ổ sinh thái với cạnh tranh thực tế, rồi phân biệt cạnh tranh loại trừ với phân li ổ sinh thái.',
    action:
      'Hoàn thành từng nhiệm vụ theo thứ tự: quan sát biểu đồ, thao tác trên mô phỏng, ghi nhận và trả lời câu hỏi trước khi mở nhiệm vụ kế tiếp.',
    observe: [
      'Hai đường cong sử dụng nguồn sống gần trùng nhau cho thấy mức chồng lấp cao.',
      'Chỉ khi nguồn sống bị giới hạn thì khả năng khai thác của mỗi loài mới giảm.',
      'Cùng một áp lực cạnh tranh có thể dẫn tới loại trừ hoặc phân li ổ sinh thái.',
      'Phân li ổ sinh thái hình thành qua nhiều thế hệ dưới tác động của chọn lọc tự nhiên.',
    ],
    record:
      'Ghi lại kết quả quan sát của từng nhiệm vụ: số nhóm thức ăn dùng chung, mức đáp ứng nhu cầu khi nguồn sống giới hạn, và mức chồng lấp trước – sau khi phân li.',
    analyze: [
      'Chồng lấp ổ sinh thái và cạnh tranh khác nhau ở điều kiện nào?',
      'Vì sao phải so sánh hai biểu đồ trước và sau khi phân li trên cùng thang đo?',
      'Điều gì chứng tỏ phân li ổ sinh thái là kết quả của quá trình tiến hoá chứ không phải thay đổi hành vi tức thời?',
    ],
    conclude:
      'Tự phát biểu mối liên hệ: chồng lấp ổ sinh thái → cạnh tranh (khi nguồn sống giới hạn) → loại trừ hoặc phân li ổ sinh thái.',
    knowledge:
      'Chồng lấp ổ sinh thái là phần trùng nhau trong phổ sử dụng nguồn sống; đó là điều kiện cần nhưng chưa đủ để kết luận cạnh tranh. Cạnh tranh chỉ xảy ra khi nguồn sống chung bị giới hạn và việc khai thác của loài này gây bất lợi cho loài kia. Hệ quả có thể là cạnh tranh loại trừ (một loài bị loại khỏi môi trường sống) hoặc phân li ổ sinh thái (các loài dịch chuyển phổ sử dụng nguồn sống và cùng tồn tại). Phân li ổ sinh thái là biến đổi di truyền tích luỹ qua nhiều thế hệ, không phải thay đổi hành vi nhất thời.',
    apply:
      'Hai loài chim cùng ăn hạt trên một cánh đồng nhưng nguồn hạt dồi dào vào mùa thu và khan hiếm vào mùa đông. Dự đoán thời điểm có thể quan sát cạnh tranh rõ nhất và giải thích.',
    hints: [
      'Nhiệm vụ 1 chỉ yêu cầu mô tả mức chồng lấp, chưa kết luận cạnh tranh.',
      'Nhiệm vụ 2: thử nguồn sống rất dồi dào và rất khan hiếm để thấy sự khác biệt.',
      'Nhiệm vụ 3: đọc kĩ nhãn và thang đo của hai biểu đồ trước – sau.',
    ],
    minInteractions: 3,
    textbook: 'SGK Sinh học 12 – Kết nối tri thức với cuộc sống, Bài 26 – Ổ sinh thái (Hình 26.6).',
    tasks: [
      {
        id: 'task1',
        title: 'Nhiệm vụ 1 – Khám phá sự chồng lấp ổ sinh thái',
        mission:
          'Quan sát đường cong sử dụng nguồn sống của hai loài (Hình 26.6) và xác định vùng chồng lấp giữa chúng.',
        action:
          'Bật lớp “vùng chồng lấp” trên biểu đồ và đọc các nhóm kích thước thức ăn mà cả hai loài cùng sử dụng.',
        observe: [
          'Hai đường cong gần như trùng nhau ở nhóm “Nhỏ” và “Trung bình”.',
          'Cả hai loài cùng sử dụng 5/5 nhóm thức ăn nhưng với mức độ khác nhau.',
          'Vùng chồng lấp nằm ở phần hai đường cong cùng nằm trên trục hoành.',
        ],
        recordPrompt: 'Nhận xét mức độ giống nhau trong cách sử dụng nguồn sống của hai loài.',
        questions: [
          'Hai loài có thể gặp phải vấn đề gì nếu cùng khai thác một nguồn sống có giới hạn?',
        ],
        knowledge:
          'Chồng lấp ổ sinh thái là phần trùng nhau trong phổ sử dụng nguồn sống của hai loài. Chồng lấp càng lớn thì hai loài càng có khả năng dùng chung nguồn sống, nhưng chồng lấp tự nó chỉ là dữ liệu mô tả: nếu nguồn sống dồi dào, hai loài vẫn cùng tồn tại mà không cạnh tranh.',
        dataStatus: 'ASSUMED',
        textbook: 'Hình 26.6, SGK Sinh học 12 – Kết nối tri thức với cuộc sống (dữ liệu kiểm tra ASSUMED).',
        visual: 'overlap',
        chartIds: ['a02-overlap'],
      },
      {
        id: 'task2',
        title: 'Nhiệm vụ 2 – Tìm hiểu cạnh tranh giữa các loài',
        mission:
          'Cho hai loài cùng khai thác một nguồn sống có giới hạn và xem khả năng khai thác nguồn sống của mỗi loài thay đổi ra sao.',
        action:
          'Kéo thanh “Nguồn sống có sẵn” từ mức dồi dào xuống mức khan hiếm; ghi lại mức đáp ứng nhu cầu của mỗi loài ở ít nhất hai mức.',
        observe: [
          'Khi nguồn sống còn dồi dào, cả hai loài đều đáp ứng đủ nhu cầu.',
          'Khi tổng nhu cầu vượt nguồn sống, mức đáp ứng của cả hai loài đều giảm.',
          'Mức giảm không giống nhau vì tỉ lệ khai thác của hai loài khác nhau trong mô hình.',
        ],
        recordPrompt:
          'Ghi lại mức đáp ứng nhu cầu của hai loài ở hai mức nguồn sống em đã thử và nhận xét tác động bất lợi.',
        questions: [
          'Vì sao hai loài có ổ sinh thái chồng lấp có thể xảy ra cạnh tranh?',
          'Có phải mọi trường hợp chồng lấp ổ sinh thái đều dẫn đến cạnh tranh không?',
          'Điều kiện nào khiến sự cạnh tranh trở nên rõ rệt?',
        ],
        knowledge:
          'Chồng lấp ổ sinh thái chỉ dẫn tới cạnh tranh khi nguồn sống chung bị giới hạn và việc khai thác của loài này làm giảm khả năng khai thác của loài kia. Cạnh tranh trở nên rõ rệt khi: hai ổ sinh thái chồng lấp đáng kể, nguồn sống khan hiếm so với tổng nhu cầu, và khả năng khai thác của các loài không hoàn toàn như nhau.',
        dataStatus: 'CALCULATED',
        textbook: 'Vận dụng kiến thức Bài 26 – Ổ sinh thái; số liệu là kết quả tính của mô hình.',
        visual: 'competition',
        chartIds: ['a02-competition'],
      },
      {
        id: 'task3',
        title: 'Nhiệm vụ 3 – Khám phá hệ quả của cạnh tranh',
        mission:
          'Đối chiếu hai hệ quả có thể xảy ra của cạnh tranh: cạnh tranh loại trừ và phân li ổ sinh thái.',
        action:
          'Xem Tình huống A, sau đó chuyển sang Tình huống B và so sánh hai biểu đồ trước – sau khi phân li (cùng thang đo, cùng nhóm phân loại).',
        observe: [
          'Tình huống A: một loài suy giảm mạnh và bị loại khỏi môi trường sống.',
          'Tình huống B: phổ sử dụng nguồn sống của loài II dịch sang nhóm thức ăn nhỏ hơn.',
          'Mức chồng lấp ở Tình huống B giảm sau khi phân li.',
        ],
        recordPrompt: 'Nhận xét hệ quả của cạnh tranh trong Tình huống A (cạnh tranh loại trừ).',
        questions: [
          'Vì sao hai biểu đồ ở Tình huống B phải dùng cùng thang đo và cùng nhóm phân loại?',
          'Mức chồng lấp giảm có ý nghĩa gì đối với khả năng cùng tồn tại của hai loài?',
        ],
        knowledge:
          'Cạnh tranh gay gắt trên nguồn sống giới hạn có thể dẫn tới cạnh tranh loại trừ: loài yếu hơn suy giảm và bị loại khỏi môi trường sống. Hướng khác là phân li ổ sinh thái: các loài dịch chuyển phổ sử dụng nguồn sống, giảm chồng lấp và cùng tồn tại. Hai hệ quả này khác nhau về bản chất, không được dùng lẫn cho nhau.',
        dataStatus: 'ASSUMED',
        textbook: 'Hình 26.6, SGK Sinh học 12 – Kết nối tri thức với cuộc sống (dữ liệu kiểm tra ASSUMED).',
        visual: 'compare',
        chartIds: ['a02-before', 'a02-after'],
        situations: [
          {
            id: 'A',
            title: 'Tình huống A – Cạnh tranh loại trừ',
            description:
              'Hai loài cạnh tranh gay gắt trên nguồn sống giới hạn; loài II có ưu thế khai thác lớn hơn. Theo dõi kích thước quần thể của hai loài qua các thế hệ.',
            chartIds: ['a02-exclusion'],
            questions: [
              'Hệ quả nào xảy ra với loài I, và điều kiện nào của mô hình dẫn tới hệ quả đó?',
            ],
          },
          {
            id: 'B',
            title: 'Tình huống B – Phân li ổ sinh thái',
            description:
              'Hai biểu đồ đường cong sử dụng nguồn sống TRƯỚC và SAU khi phân li, dùng cùng thang đo 0–50% và cùng năm nhóm kích thước thức ăn.',
            chartIds: ['a02-before', 'a02-after'],
            questions: [
              'Vì sao phải dùng cùng thang đo và cùng nhóm phân loại khi so sánh hai biểu đồ?',
              'Mức chồng lấp giảm có ý nghĩa gì đối với khả năng cùng tồn tại của hai loài?',
            ],
          },
        ],
      },
      {
        id: 'task4',
        title: 'Nhiệm vụ 4 – Giải thích vai trò của tiến hoá',
        mission:
          'Giải thích vì sao phân li ổ sinh thái là kết quả của tiến hoá dưới tác động của các nhân tố tiến hoá và chọn lọc tự nhiên.',
        action:
          'Quan sát sơ đồ phân hoá ổ sinh thái qua các thế hệ (sơ đồ tĩnh, không dùng thanh trượt thời gian) và nối mỗi giai đoạn với áp lực chọn lọc tương ứng.',
        observe: [
          'Thế hệ đầu: hai loài còn chồng lấp mạnh về nguồn sống.',
          'Các thế hệ giữa: cá thể khai thác nguồn sống ít trùng với loài kia để lại nhiều con hơn.',
          'Các thế hệ sau: phổ sử dụng nguồn sống tách xa nhau, mức chồng lấp giảm.',
        ],
        recordPrompt:
          'Mô tả sự thay đổi phổ sử dụng nguồn sống của hai loài qua các thế hệ trong sơ đồ.',
        questions: [
          'Cạnh tranh có vai trò gì trong quá trình phân li ổ sinh thái?',
          'Vì sao phân li ổ sinh thái giúp các loài cùng tồn tại lâu dài trong một sinh cảnh?',
        ],
        knowledge:
          'Khi nguồn sống bị giới hạn, cạnh tranh tạo áp lực chọn lọc: cá thể khai thác nguồn sống ít trùng với loài kia có lợi thế sinh sản. Qua nhiều thế hệ, tần số các kiểu hình đó tăng dần, phổ sử dụng nguồn sống dịch chuyển và chồng lấp giảm — đó là phân li ổ sinh thái. Đây là biến đổi di truyền tích luỹ qua các thế hệ, khác về bản chất với thay đổi hành vi tức thời trong mô phỏng.',
        dataStatus: 'TEXTBOOK',
        textbook: 'SGK Sinh học 12 – Kết nối tri thức với cuộc sống, Bài 26 – Ổ sinh thái.',
        visual: 'divergence',
        chartIds: [],
      },
    ],
  },

  A03: {
    unitId: 'A03',
    mission:
      'Phân tích ổ sinh thái của bọ rùa sáu đốm (Menochilus sexmaculatus) theo SGK Sinh học 12 – Kết nối tri thức, rồi vận dụng vào tình huống thực tiễn.',
    action:
      'Thay đổi nhiệt độ, độ ẩm, mật độ rệp và cây chủ để xác định nhân tố đang giới hạn ổ sinh thái của bọ rùa sáu đốm.',
    observe: [
      'Bọ rùa sáu đốm hoạt động và tìm mồi hiệu quả nhất trong khoảng nhiệt độ, độ ẩm thuận lợi.',
      'Sức ăn tăng khi mật độ rệp tăng nhưng chậm dần và bão hoà.',
      'Cây chủ khác nhau làm hiệu quả tìm mồi thay đổi dù cùng mật độ rệp.',
    ],
    record:
      'Ghi lại nhân tố giới hạn và độ rộng ổ sinh thái theo nhiệt độ tại tổ hợp điều kiện em chọn.',
    analyze: [
      'Nhân tố nào trong ba nhóm nhân tố (nhiệt độ, độ ẩm, thức ăn – cây chủ) đang giới hạn ổ sinh thái của bọ rùa sáu đốm ở điều kiện em chọn? Vì sao?',
      'Vì sao cùng một mật độ rệp nhưng hiệu quả khai thác thức ăn lại khác nhau trên các cây chủ?',
      'Nếu nhiệt độ nằm ngoài vùng thuận lợi thì việc tăng mật độ rệp có làm bọ rùa phát triển tốt hơn không?',
    ],
    conclude:
      'Phát biểu nhận xét về ổ sinh thái của bọ rùa sáu đốm và vai trò của từng nhóm nhân tố sinh thái.',
    knowledge:
      'Ổ sinh thái của bọ rùa sáu đốm được tạo bởi tổ hợp nhiều nhân tố: nhiệt độ và độ ẩm quyết định vùng hoạt động thuận lợi; thức ăn (rệp) và cây chủ quyết định khả năng khai thác nguồn sống. Ổ sinh thái chung bị giới hạn bởi nhân tố bất lợi nhất, nên khi nhiệt độ bất lợi thì tăng lượng thức ăn không thể bù đắp. Hiểu ổ sinh thái của loài thiên địch giúp bố trí cây trồng và thời điểm canh tác hợp lí để bảo vệ thiên địch trong kiểm soát rệp hại.',
    apply:
      'Một vườn đậu bị rệp tấn công mạnh vào đỉnh điểm mùa khô, nắng nóng. Hãy đề xuất hai biện pháp canh tác giúp bọ rùa sáu đốm phát huy vai trò kiểm soát rệp, kèm giải thích dựa trên ổ sinh thái của loài.',
    hints: [
      'So sánh mức phù hợp của ba nhóm nhân tố; nhân tố thấp nhất đang giới hạn.',
      'Chú ý sức ăn bão hoà khi mật độ rệp đã cao.',
      'Thay cây chủ để thấy hiệu quả tìm mồi thay đổi dù cùng mật độ rệp.',
    ],
    minInteractions: 3,
    textbook:
      'SGK Sinh học 12 – Kết nối tri thức với cuộc sống: ví dụ bọ rùa sáu đốm (Menochilus sexmaculatus) trong Bài 26 – Ổ sinh thái.',
  },
  ...extraLearningScripts,
};
