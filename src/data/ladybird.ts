import type { DataStatus } from '../types';

/**
 * MODULE C – KHÁM PHÁ LOÀI VÀ TƯƠNG TÁC.
 * Đối tượng trung tâm: bọ rùa sáu đốm Menochilus sexmaculatus (Fabricius, 1781).
 *
 * Nguyên tắc dữ liệu:
 * - Mọi con số dùng trong mô hình đều mang nhãn trạng thái.
 * - Các giá trị định lượng ở đây là ASSUMED (giả định phục vụ dạy học), lấy
 *   khoảng tham khảo từ tài liệu về bọ rùa ăn rệp; chưa phải số liệu đo của
 *   một thí nghiệm cụ thể và chưa đối chiếu toàn văn trong môi trường này.
 * - Không dùng kết quả của một thí nghiệm để khẳng định quy luật chung.
 */

export interface SourceRef {
  id: string;
  citation: string;
  kind: 'book' | 'journal' | 'textbook';
  conditions: string;
  scope: string;
  caveat: string;
}

export const SOURCES: SourceRef[] = [
  {
    id: 'dixon2000',
    citation:
      'Dixon, A. F. G. (2000). Insect Predator–Prey Dynamics: Ladybird Beetles and Biological Control. Cambridge University Press.',
    kind: 'book',
    conditions: 'Tổng quan lý thuyết và số liệu về bọ rùa ăn rệp ở vùng ôn đới và cận nhiệt đới.',
    scope:
      'Dùng để tham khảo cơ chế phản ứng chức năng (Holling type II) và ảnh hưởng của mật độ con mồi lên sức ăn.',
    caveat:
      'Phần lớn ví dụ là loài bọ rùa vùng ôn đới, không phải M. sexmaculatus; không được trích dẫn như số liệu của loài này.',
  },
  {
    id: 'hodek2012',
    citation:
      'Hodek, I., van Emden, H. F., & Honěk, A. (Eds.) (2012). Ecology and Behaviour of the Ladybird Beetles (Coccinellidae). Wiley-Blackwell.',
    kind: 'book',
    conditions: 'Tổng quan sinh thái, vòng đời và hành vi của họ Coccinellidae trên nhiều vùng địa lý.',
    scope:
      'Dùng cho mô tả vòng đời 4 pha (trứng, ấu trùng 4 tuổi, nhộng, trưởng thành) và hành vi tìm kiếm con mồi.',
    caveat:
      'Thời gian phát triển thay đổi mạnh theo nhiệt độ, thức ăn và chủng quần thể; giá trị trong mô hình là giả định.',
  },
  {
    id: 'omkar2004',
    citation:
      'Omkar, & Pervez, A. (2004). Predaceous coccinellids in India: predator–predator and predator–prey interactions. Oriental Insects, 38, 147–168.',
    kind: 'journal',
    conditions: 'Nghiên cứu trên bọ rùa ăn rệp ở Ấn Độ, có xét M. sexmaculatus trong nhóm loài được khảo sát.',
    scope:
      'Dùng để tham khảo tập con mồi (rệp muội) và tương tác trong guild bọ rùa ăn rệp.',
    caveat:
      'Kết quả phụ thuộc loài rệp, mùa và điều kiện phòng thí nghiệm; không suy rộng thành quy luật cho mọi quần thể.',
  },
  {
    id: 'agarwala2001',
    citation:
      'Agarwala, B. K., & Yasuda, H. (2001). Larval interactions in aphidophagous predators. Entomologia Experimentalis et Applicata, 98(3), 279–287.',
    kind: 'journal',
    conditions: 'Thí nghiệm về tương tác ấu trùng giữa các loài săn mồi ăn rệp trong điều kiện phòng thí nghiệm.',
    scope:
      'Dùng để tham khảo hiện tượng ăn thịt lẫn nhau giữa ấu trùng khi thiếu con mồi (một quan hệ đối kháng trong hệ thống).',
    caveat:
      'Điều kiện thí nghiệm nhân tạo, mật độ con mồi thấp; không khẳng định hiện tượng này chi phối ngoài tự nhiên.',
  },
  {
    id: 'sgk12',
    citation:
      'Sinh học 12 – Kết nối tri thức với cuộc sống, chương Sinh thái học (nội dung quan hệ sinh thái và ổ sinh thái).',
    kind: 'textbook',
    conditions: 'Kiến thức chuẩn của chương trình phổ thông.',
    scope: 'Dùng cho định nghĩa các kiểu quan hệ: cộng sinh, hợp tác, hội sinh, cạnh tranh, kí sinh, sinh vật ăn sinh vật, ức chế – cảm nhiễm.',
    caveat: 'Sách giáo khoa trình bày khái niệm, không cung cấp số liệu định lượng cho loài cụ thể.',
  },
];

export interface StageSpec {
  id: string;
  name: string;
  /** Thời gian phát triển ở 25 °C (ngày) – ASSUMED. */
  durationDays: number;
  /** Số rệp ăn được mỗi ngày ở 25 °C – ASSUMED. */
  consumptionPerDay: number;
  morphology: string;
  behaviour: string;
  dataStatus: DataStatus;
}

export const STAGES: StageSpec[] = [
  {
    id: 'egg',
    name: 'Trứng',
    durationDays: 3,
    consumptionPerDay: 0,
    morphology:
      'Trứng hình bầu dục, màu vàng nhạt, dài khoảng 1 mm, đẻ thành cụm 5–20 quả đứng thẳng trên mặt lá hoặc gần ổ rệp.',
    behaviour: 'Không ăn. Trứng được đặt gần nguồn rệp để ấu trùng mới nở có thức ăn ngay.',
    dataStatus: 'ASSUMED',
  },
  {
    id: 'larva1',
    name: 'Ấu trùng tuổi 1',
    durationDays: 1.5,
    consumptionPerDay: 10,
    morphology: 'Ấu trùng dài 1–2 mm, cơ thể thuôn, màu nâu xám, chưa có đốm rõ.',
    behaviour: 'Bò tìm rệp quanh ổ; sức ăn thấp, dễ chết nếu không gặp con mồi trong 24 giờ đầu.',
    dataStatus: 'ASSUMED',
  },
  {
    id: 'larva2',
    name: 'Ấu trùng tuổi 2',
    durationDays: 1.5,
    consumptionPerDay: 20,
    morphology: 'Dài 2–4 mm, xuất hiện vệt cam nhạt ở hai bên ngực.',
    behaviour: 'Tìm mồi tích cực hơn, bắt đầu ăn cả rệp non lẫn rệp trưởng thành.',
    dataStatus: 'ASSUMED',
  },
  {
    id: 'larva3',
    name: 'Ấu trùng tuổi 3',
    durationDays: 2,
    consumptionPerDay: 35,
    morphology: 'Dài 4–6 mm, đốm cam–vàng hình thành rõ ở các đốt bụng.',
    behaviour: 'Bắt mồi chủ động, có thể ăn thịt ấu trùng loài khác khi thiếu rệp.',
    dataStatus: 'ASSUMED',
  },
  {
    id: 'larva4',
    name: 'Ấu trùng tuổi 4',
    durationDays: 2.5,
    consumptionPerDay: 60,
    morphology: 'Dài 6–8 mm, thân rộng, màu nâu đen với các đốm cam đặc trưng; giai đoạn ăn mạnh nhất.',
    behaviour: 'Tiêu thụ phần lớn lượng rệp của cả đời ấu trùng; trước hoá nhộng giảm ăn khoảng nửa ngày.',
    dataStatus: 'ASSUMED',
  },
  {
    id: 'pupa',
    name: 'Nhộng',
    durationDays: 3.5,
    consumptionPerDay: 0,
    morphology: 'Nhộng trần, gắn vào lá bằng phần bụng, màu cam–nâu, dài 4–5 mm, có các đốm đen.',
    behaviour: 'Không ăn, không di chuyển; rất dễ bị kí sinh và bị ăn thịt.',
    dataStatus: 'ASSUMED',
  },
  {
    id: 'adult',
    name: 'Trưởng thành',
    durationDays: 30,
    consumptionPerDay: 50,
    morphology:
      'Cánh cứng màu đỏ cam đến vàng, mỗi cánh có 3 đốm đen (tổng 6 đốm); con đực nhỏ hơn con cái, đốm có thể biến đổi theo chủng quần thể.',
    behaviour:
      'Bay tìm ổ rệp, ăn cả rệp non và rệp trưởng thành; con cái đẻ trứng gần ổ rệp. Trưởng thành có thể ăn thịt trứng và ấu trùng tuổi nhỏ của loài mình khi thiếu mồi.',
    dataStatus: 'ASSUMED',
  },
];

export interface HostPlant {
  id: string;
  name: string;
  note: string;
}

export const HOST_PLANTS: HostPlant[] = [
  { id: 'cassava', name: 'Sắn (khoai mì)', note: 'Nơi thường gặp rệp sáp bột hồng; bọ rùa sáu đốm có mặt trên lá và ngọn.' },
  { id: 'citrus', name: 'Cam, quýt', note: 'Rệp muội tập trung ở ngọn non và mặt dưới lá.' },
  { id: 'cucurbit', name: 'Bầu, bí, dưa', note: 'Rệp muội bùng phát nhanh trên ngọn non, thuận lợi cho bọ rùa săn mồi.' },
  { id: 'cotton', name: 'Bông', note: 'Hệ rệp muội và rệp sáp phong phú, thường được dùng trong nghiên cứu sinh học.' },
  { id: 'rose', name: 'Hồng', note: 'Rệp muội trên nụ và ngọn; dễ quan sát bọ rùa ở quy mô nhỏ.' },
];

export interface SpeciesRelation {
  partner: string;
  type: string;
  detail: string;
  dataStatus: DataStatus;
  sourceId: string;
}

export const SPECIES_RELATIONS: SpeciesRelation[] = [
  {
    partner: 'Rệp muội (Aphis gossypii, Myzus persicae…)',
    type: 'Sinh vật ăn sinh vật (bọ rùa ăn rệp)',
    detail:
      'Ấu trùng và trưởng thành ăn rệp; đây là quan hệ đối kháng trong đó bọ rùa có lợi, rệp bị hại và bị giết.',
    dataStatus: 'TEXTBOOK',
    sourceId: 'omkar2004',
  },
  {
    partner: 'Kiến (một số loài bảo vệ rệp)',
    type: 'Bảo vệ tương hỗ giữa kiến và rệp; kiến có thể xua đuổi bọ rùa',
    detail:
      'Kiến lấy mật ngọt từ rệp và xua đuổi thiên địch. Với bọ rùa, đây là tương tác gián tiếp làm giảm khả năng tiếp cận con mồi, không phải quan hệ trực tiếp giữa kiến và bọ rùa.',
    dataStatus: 'UNVERIFIED',
    sourceId: 'hodek2012',
  },
  {
    partner: 'Ấu trùng bọ rùa khác loài / cùng loài',
    type: 'Ăn thịt lẫn nhau khi thiếu mồi (cạnh tranh – ăn thịt trong guild)',
    detail:
      'Khi mật độ rệp rất thấp, ấu trùng tuổi lớn có thể ăn trứng và ấu trùng tuổi nhỏ. Đây là quan hệ đối kháng nội bộ, phụ thuộc mạnh vào mật độ con mồi.',
    dataStatus: 'EMPIRICAL',
    sourceId: 'agarwala2001',
  },
  {
    partner: 'Ong kí sinh trứng (nhóm Trichogrammatidae, Encyrtidae)',
    type: 'Kí sinh',
    detail:
      'Ong kí sinh đẻ trứng vào trứng bọ rùa; vật kí sinh có lợi, trứng vật chủ không nở. Tỉ lệ kí sinh biến động rất mạnh theo mùa và khu vực.',
    dataStatus: 'UNVERIFIED',
    sourceId: 'hodek2012',
  },
  {
    partner: 'Nấm kí sinh côn trùng (Beauveria, Metarhizium)',
    type: 'Kí sinh gây bệnh',
    detail:
      'Bào tử nấm xâm nhập qua vỏ kitin, gây chết; thường tăng trong điều kiện ẩm cao, thông thoáng kém.',
    dataStatus: 'UNVERIFIED',
    sourceId: 'hodek2012',
  },
];

export interface ModelRange {
  label: string;
  value: string;
  unit: string;
  status: DataStatus;
  note: string;
}

export const DATA_TABLE: ModelRange[] = [
  { label: 'Thời gian trứng → trưởng thành ở 25 °C', value: '14–16', unit: 'ngày', status: 'ASSUMED', note: 'Tổng thời gian các pha trong mô hình; nhiệt độ cao hơn rút ngắn, quá cao làm tăng chết.' },
  { label: 'Số rệp ấu trùng ăn để hoàn thành 4 tuổi', value: '200–300', unit: 'con', status: 'ASSUMED', note: 'Giá trị giả định dùng cho so sánh giữa các tuổi.' },
  { label: 'Sức ăn tuổi 4 so với tuổi 1', value: '≈6', unit: 'lần', status: 'ASSUMED', note: 'Tuổi 4 tiêu thụ phần lớn lượng rệp của giai đoạn ấu trùng.' },
  { label: 'Số đốm trên cánh cứng trưởng thành', value: '6', unit: 'đốm', status: 'TEXTBOOK', note: 'Đặc điểm nhận dạng của M. sexmaculatus; hình dạng đốm có biến dị.' },
  { label: 'Số tuổi ấu trùng', value: '4', unit: 'tuổi', status: 'TEXTBOOK', note: 'Đặc điểm chung của họ Coccinellidae.' },
];

export const SPECIES_PROFILE = {
  scientificName: 'Menochilus sexmaculatus',
  authority: '(Fabricius, 1781)',
  vietnameseName: 'Bọ rùa sáu đốm',
  family: 'Coccinellidae (họ Bọ rùa)',
  order: 'Coleoptera (bộ Cánh cứng)',
  size: 'Trưởng thành dài 4–6 mm',
  diet: 'Rệp muội, rệp sáp non, trứng và ấu trùng nhỏ của côn trùng nhỏ',
  habitat: 'Ruộng rau, vườn cây ăn quả, cây bụi; trên mặt dưới lá và ngọn non nơi có ổ rệp',
  role: 'Thiên địch ăn rệp – một mắt lưới trong lưới thức ăn của hệ sinh thái nông nghiệp',
  note:
    'Hình thái và tập tính được mô tả theo đặc điểm chung của loài; các giá trị số là ASSUMED, cần thay bằng số liệu đo của lớp/thí nghiệm thực tế trước khi dùng để kết luận định lượng.',
};

export const STAGE_ORDER = STAGES.map((stage) => stage.id);

export function getStage(id: string): StageSpec {
  return STAGES.find((stage) => stage.id === id) ?? STAGES[0];
}

export function getSource(id: string): SourceRef {
  return SOURCES.find((source) => source.id === id) ?? SOURCES[0];
}
