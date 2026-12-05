import type { DataStatus } from '../types';

/**
 * MODULE D – KHÁM PHÁ HỆ SINH THÁI.
 *
 * Bốn hệ sinh thái với vùng sinh cảnh, loài, liên kết dinh dưỡng và dữ liệu
 * không gian. Nguyên tắc: mọi liên kết đều có nhãn trạng thái; liên kết chưa
 * xác minh không được dùng để khẳng định quan hệ khoa học, chỉ hiển thị kèm
 * cảnh báo.
 *
 * Toạ độ x, y tính theo phần trăm (0–100) của khung bản đồ 2D.
 */

export type TrophicGroup = 'producer' | 'herbivore' | 'carnivore' | 'omnivore' | 'detritivore';

export const TROPHIC_GROUP_INFO: Record<TrophicGroup, { label: string; color: string }> = {
  producer: { label: 'Sinh vật sản xuất', color: '#2f855a' },
  herbivore: { label: 'Sinh vật tiêu thụ bậc 1', color: '#b7791f' },
  carnivore: { label: 'Sinh vật tiêu thụ bậc 2+', color: '#9b2c2c' },
  omnivore: { label: 'Sinh vật ăn tạp', color: '#6b46c1' },
  detritivore: { label: 'Sinh vật phân giải / ăn mùn', color: '#4a5568' },
};

export type LinkType = 'herbivory' | 'predation' | 'parasitism' | 'mutualism' | 'decomposition';

export const LINK_TYPE_INFO: Record<LinkType, { label: string; note: string }> = {
  herbivory: { label: 'Ăn thực vật', note: 'Sinh vật tiêu thụ ăn một phần cơ thể thực vật.' },
  predation: { label: 'Sinh vật ăn sinh vật', note: 'Con mồi bị giết và tiêu thụ.' },
  parasitism: { label: 'Kí sinh', note: 'Vật kí sinh sống trên/dựa vào vật chủ, không giết ngay.' },
  mutualism: { label: 'Cộng sinh / hỗ trợ', note: 'Hai loài cùng có lợi trong quan hệ trực tiếp.' },
  decomposition: { label: 'Phân giải', note: 'Sinh vật phân giải xử lý mùn bã hữu cơ.' },
};

export interface ZoneSpec {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  description: string;
  /** Độ sẵn có nước tương đối của vùng (0–1), dùng cho chỉ số nguồn sống. */
  water?: number;
}

export interface SpeciesNode {
  id: string;
  name: string;
  latin: string;
  group: TrophicGroup;
  zoneId: string;
  x: number;
  y: number;
  /** Đường di chuyển mẫu (toạ độ phần trăm). */
  path: { x: number; y: number }[];
  note: string;
  status: DataStatus;
}

export interface TrophicLink {
  from: string;
  to: string;
  type: LinkType;
  status: DataStatus;
  note: string;
}

export interface EcosystemSpec {
  id: string;
  name: string;
  country: string;
  area: string;
  climate: string;
  summary: string;
  /** Điều kiện được mô tả và điều kiện chưa được mô hình hoá. */
  scope: string;
  caution: string;
  zones: ZoneSpec[];
  species: SpeciesNode[];
  links: TrophicLink[];
  sources: string[];
}

export const ECOSYSTEMS: Record<string, EcosystemSpec> = {
  cattien: {
    id: 'cattien',
    name: 'Vườn quốc gia Cát Tiên',
    country: 'Việt Nam (Đồng Nai, Lâm Đồng, Bình Phước)',
    area: 'Khoảng 71.000 ha (theo số liệu công bố của vườn)',
    climate: 'Nhiệt đới gió mùa, mùa khô rõ rệt (tháng 11–4) và mùa mưa (tháng 5–10)',
    summary:
      'Rừng thường xanh nhiệt đới ẩm đất thấp, có trảng cỏ bán ngập và vùng đất ngập nước Bàu Sấu — nơi có quần thể cá sấu Xiêm được bảo tồn.',
    scope:
      'Mô hình thể hiện một phần lưới thức ăn đã được ghi nhận trong các tài liệu về vườn. Các loài lớn có vùng sống rộng, không phản ánh mật độ thực tế.',
    caution:
      'Vườn có nhiều loài thú lớn quý hiếm nhưng số liệu mật độ thay đổi theo đợt điều tra; mô hình không đưa ra mật độ hay ước lượng quần thể.',
    zones: [
      { id: 'forest', name: 'Rừng thường xanh', x: 2, y: 4, width: 56, height: 52, fill: '#c6f6d5', description: 'Rừng kín nhiều tầng tán, ưu thế bằng lăng, dầu, săng lẻ.' },
      { id: 'grass', name: 'Trảng cỏ bán ngập', x: 60, y: 4, width: 36, height: 30, fill: '#fefcbf', description: 'Trảng cỏ rộng ngập nước theo mùa, nơi thú ăn cỏ kiếm ăn.' },
      { id: 'wetland', name: 'Đất ngập nước Bàu Sấu', x: 60, y: 36, width: 36, height: 28, fill: '#bee3f8', description: 'Vùng đầm lầy và hồ, sinh cảnh của cá sấu Xiêm và chim nước.' },
      { id: 'stream', name: 'Suối Đồng Nai', x: 2, y: 58, width: 94, height: 16, fill: '#c3dafe', description: 'Suối chảy quanh năm, hành lang di chuyển của nhiều loài.' },
    ],
    species: [
      { id: 'banglang', name: 'Bằng lăng', latin: 'Lagerstroemia spp.', group: 'producer', zoneId: 'forest', x: 18, y: 20, path: [], note: 'Cây gỗ lớn, tán rộng; quả và lá là thức ăn của nhiều loài.', status: 'TEXTBOOK' },
      { id: 'cotranh', name: 'Cỏ tranh', latin: 'Imperata cylindrica', group: 'producer', zoneId: 'grass', x: 78, y: 16, path: [], note: 'Cỏ ưu thế ở trảng cỏ, thức ăn chính của thú ăn cỏ.', status: 'TEXTBOOK' },
      { id: 'botot', name: 'Bò tót', latin: 'Bos gaurus', group: 'herbivore', zoneId: 'forest', x: 34, y: 34, path: [{ x: 30, y: 30 }, { x: 44, y: 40 }, { x: 34, y: 34 }], note: 'Ăn cỏ và lá non; cần vùng rừng rộng liền mạch.', status: 'TEXTBOOK' },
      { id: 'nai', name: 'Nai', latin: 'Rusa unicolor', group: 'herbivore', zoneId: 'grass', x: 70, y: 24, path: [{ x: 70, y: 24 }, { x: 86, y: 22 }, { x: 78, y: 30 }, { x: 70, y: 24 }], note: 'Ăn cỏ non và lá bụi, hoạt động mạnh lúc sáng sớm và chiều tối.', status: 'TEXTBOOK' },
      { id: 'vuon', name: 'Vượn đen má hung', latin: 'Nomascus gabriellae', group: 'omnivore', zoneId: 'forest', x: 24, y: 42, path: [{ x: 24, y: 42 }, { x: 40, y: 30 }, { x: 24, y: 42 }], note: 'Ăn quả, lá non và côn trùng trên tán rừng.', status: 'TEXTBOOK' },
      { id: 'casau', name: 'Cá sấu Xiêm', latin: 'Crocodylus siamensis', group: 'carnivore', zoneId: 'wetland', x: 78, y: 50, path: [{ x: 78, y: 50 }, { x: 88, y: 56 }, { x: 78, y: 50 }], note: 'Săn mồi ở mép nước; quần thể hoang dã rất nhỏ, được bảo tồn tích cực.', status: 'TEXTBOOK' },
      { id: 'cavoi', name: 'Cá lóc', latin: 'Channa striata', group: 'carnivore', zoneId: 'stream', x: 46, y: 66, path: [{ x: 20, y: 66 }, { x: 70, y: 68 }, { x: 46, y: 66 }], note: 'Cá săn mồi ở suối và vùng nước tĩnh.', status: 'TEXTBOOK' },
    ],
    links: [
      { from: 'banglang', to: 'vuon', type: 'herbivory', status: 'TEXTBOOK', note: 'Vượn ăn quả và lá non của cây tán rừng.' },
      { from: 'cotranh', to: 'nai', type: 'herbivory', status: 'TEXTBOOK', note: 'Nai ăn cỏ non ở trảng.' },
      { from: 'cotranh', to: 'botot', type: 'herbivory', status: 'TEXTBOOK', note: 'Bò tót ăn cỏ và lá non.' },
      { from: 'cavoi', to: 'casau', type: 'predation', status: 'TEXTBOOK', note: 'Cá sấu săn cá và động vật nhỏ ở mép nước.' },
      { from: 'nai', to: 'casau', type: 'predation', status: 'UNVERIFIED', note: 'Có ghi nhận cá sấu tấn công thú đến uống nước nhưng hiếm; chưa đủ dữ kiện cho mô hình định lượng.' },
      { from: 'banglang', to: 'cavoi', type: 'decomposition', status: 'UNVERIFIED', note: 'Mùn bã thực vật vào suối là nguồn dinh dưỡng gián tiếp; cần dữ liệu địa phương.' },
    ],
    sources: [
      'Báo cáo và trang thông tin của Vườn quốc gia Cát Tiên (diện tích, phân vùng sinh cảnh).',
      'Tài liệu bảo tồn cá sấu Xiêm tại Bàu Sấu.',
    ],
  },
  serengeti: {
    id: 'serengeti',
    name: 'Đồng cỏ Serengeti',
    country: 'Tanzania (kèm phần phía Kenya)',
    area: 'Khoảng 30.000 km²',
    climate: 'Nhiệt đới bán khô hạn, mưa theo mùa, có hai mùa khô',
    summary:
      'Hệ sinh thái đồng cỏ rộng lớn nổi tiếng với di cư của linh dương đầu bò và ngựa vằn, cùng chuỗi ăn thịt tập trung quanh các vùng nước.',
    scope:
      'Mô hình chỉ thể hiện cấu trúc dinh dưỡng điển hình; không phản ánh số lượng cá thể của từng đợt di cư.',
    caution:
      'Quy mô quần thể thay đổi rất mạnh giữa các năm; không dùng mô hình để suy đoán số lượng cá thể ngoài thực địa.',
    zones: [
      { id: 'plains', name: 'Đồng cỏ ngắn', x: 2, y: 4, width: 60, height: 44, fill: '#fefcbf', description: 'Đồng cỏ ngắn trên đất bazan, nơi tập trung thú ăn cỏ.' },
      { id: 'woodland', name: 'Rừng cây bụi', x: 64, y: 4, width: 32, height: 44, fill: '#c6f6d5', description: 'Cây keo và bụi gai, nơi hươu cao cổ và voi kiếm ăn.' },
      { id: 'river', name: 'Sông và vùng nước', x: 2, y: 50, width: 94, height: 14, fill: '#bee3f8', description: 'Sông Grumeti và hồ nước, điểm tụ của mọi loài trong mùa khô.' },
      { id: 'kopje', name: 'Đá Kopje', x: 64, y: 66, width: 32, height: 30, fill: '#e2e8f0', description: 'Cụm đá lộ thiên, nơi báo hoa mai và linh cẩu dùng làm điểm quan sát.' },
    ],
    species: [
      { id: 'co', name: 'Cỏ bông', latin: 'Themeda triandra', group: 'producer', zoneId: 'plains', x: 20, y: 18, path: [], note: 'Cỏ bản địa ưu thế, thức ăn chính của thú móng guốc.', status: 'TEXTBOOK' },
      { id: 'acacia', name: 'Keo', latin: 'Vachellia tortilis', group: 'producer', zoneId: 'woodland', x: 80, y: 18, path: [], note: 'Cây gai có tán; lá và vỏ là thức ăn của hươu cao cổ, kiến sống trên cây.', status: 'TEXTBOOK' },
      { id: 'linhduong', name: 'Linh dương đầu bò', latin: 'Connochaetes taurinus', group: 'herbivore', zoneId: 'plains', x: 34, y: 30, path: [{ x: 20, y: 30 }, { x: 52, y: 26 }, { x: 34, y: 30 }], note: 'Di cư theo mưa để tìm cỏ non; ăn cỏ ngắn.', status: 'TEXTBOOK' },
      { id: 'nguazebra', name: 'Ngựa vằn', latin: 'Equus quagga', group: 'herbivore', zoneId: 'plains', x: 46, y: 36, path: [{ x: 46, y: 36 }, { x: 26, y: 40 }, { x: 46, y: 36 }], note: 'Ăn cỏ cao hơn linh dương đầu bò, thường đi trước đàn trong đợt di cư.', status: 'TEXTBOOK' },
      { id: 'suTu', name: 'Sư tử', latin: 'Panthera leo', group: 'carnivore', zoneId: 'plains', x: 40, y: 22, path: [{ x: 40, y: 22 }, { x: 56, y: 34 }, { x: 30, y: 40 }, { x: 40, y: 22 }], note: 'Săn theo đàn, thường nhắm thú móng guốc non hoặc yếu.', status: 'TEXTBOOK' },
      { id: 'linhcau', name: 'Linh cẩu', latin: 'Crocuta crocuta', group: 'carnivore', zoneId: 'plains', x: 52, y: 40, path: [{ x: 52, y: 40 }, { x: 36, y: 44 }, { x: 52, y: 40 }], note: 'Vừa săn vừa ăn xác; cạnh tranh trực tiếp với sư tử quanh xác mồi.', status: 'TEXTBOOK' },
      { id: 'kenkek', name: 'Kền kền', latin: 'Gyps africanus', group: 'detritivore', zoneId: 'kopje', x: 78, y: 78, path: [{ x: 78, y: 78 }, { x: 44, y: 30 }, { x: 78, y: 78 }], note: 'Ăn xác thú; tìm xác từ trên cao.', status: 'TEXTBOOK' },
    ],
    links: [
      { from: 'co', to: 'linhduong', type: 'herbivory', status: 'TEXTBOOK', note: 'Linh dương đầu bò ăn cỏ ngắn.' },
      { from: 'co', to: 'nguazebra', type: 'herbivory', status: 'TEXTBOOK', note: 'Ngựa vằn ăn cỏ, ưu tiên phần cỏ cao hơn.' },
      { from: 'linhduong', to: 'suTu', type: 'predation', status: 'TEXTBOOK', note: 'Sư tử săn linh dương đầu bò.' },
      { from: 'nguazebra', to: 'suTu', type: 'predation', status: 'TEXTBOOK', note: 'Sư tử săn ngựa vằn, nhất là cá thể non.' },
      { from: 'linhduong', to: 'linhcau', type: 'predation', status: 'TEXTBOOK', note: 'Linh cẩu săn theo đàn và ăn xác.' },
      { from: 'suTu', to: 'linhcau', type: 'predation', status: 'UNVERIFIED', note: 'Sư tử giết linh cẩu khi tranh xác, nhưng không phải quan hệ dinh dưỡng thường xuyên; chưa đủ dữ kiện để mô hình hoá.' },
      { from: 'suTu', to: 'kenkek', type: 'decomposition', status: 'TEXTBOOK', note: 'Kền kền ăn phần xác còn lại sau khi thú ăn thịt lớn đã ăn.' },
      { from: 'acacia', to: 'linhduong', type: 'herbivory', status: 'UNVERIFIED', note: 'Linh dương đầu bò chủ yếu ăn cỏ; việc ăn lá keo chỉ xảy ra khi khan thức ăn, cần dữ liệu bổ sung.' },
    ],
    sources: [
      'Tài liệu tổng quan về hệ sinh thái Serengeti và di cư của thú móng guốc.',
      'Nghiên cứu về tương tác sư tử – linh cẩu trong tranh chấp xác mồi.',
    ],
  },
  cangio: {
    id: 'cangio',
    name: 'Khu dự trữ sinh quyển rừng ngập mặn Cần Giờ',
    country: 'Việt Nam (TP. Hồ Chí Minh)',
    area: 'Khoảng 75.740 ha (theo số liệu công bố của khu dự trữ)',
    climate: 'Nhiệt đới gió mùa ven biển, chịu ảnh hưởng thuỷ triều bán nhật triều',
    summary:
      'Rừng ngập mặn phục hồi sau chiến tranh, nay là khu dự trữ sinh quyển thế giới với rừng đước, mắm và hệ động vật nước lợ giàu thành phần loài.',
    scope:
      'Mô hình thể hiện các nhóm loài đại diện của rừng ngập mặn; nhiều loài cá, giáp xác và chim chưa được đưa vào.',
    caution:
      'Độ mặn và thuỷ triều thay đổi theo mùa và theo vị trí; mô hình chỉ dùng một chỉ số nguồn sống tương đối.',
    zones: [
      { id: 'mangrove', name: 'Rừng đước, mắm', x: 2, y: 4, width: 62, height: 46, fill: '#c6f6d5', description: 'Rừng ngập mặn với rễ chống, nơi sinh sản của nhiều loài.' },
      { id: 'mudflat', name: 'Bãi bùn ven sông', x: 66, y: 4, width: 30, height: 46, fill: '#fefcbf', description: 'Bãi bùn lộ khi triều xuống, giàu mùn bã hữu cơ.' },
      { id: 'creek', name: 'Lạch nước và sông', x: 2, y: 52, width: 94, height: 16, fill: '#bee3f8', description: 'Lạch nước lợ, nơi cá và cua di chuyển theo triều.' },
      { id: 'canal', name: 'Kênh và vùng nuôi', x: 2, y: 70, width: 94, height: 26, fill: '#c3dafe', description: 'Kênh đào và vùng nuôi thuỷ sản, chịu tác động mạnh của con người.' },
    ],
    species: [
      { id: 'duoc', name: 'Đước', latin: 'Rhizophora apiculata', group: 'producer', zoneId: 'mangrove', x: 20, y: 20, path: [], note: 'Cây ngập mặn ưu thế với rễ chống; lá rụng nuôi hệ sinh vật đáy.', status: 'TEXTBOOK' },
      { id: 'mam', name: 'Mắm', latin: 'Avicennia marina', group: 'producer', zoneId: 'mangrove', x: 36, y: 34, path: [], note: 'Cây có rễ thở, chịu mặn tốt hơn đước; thường ở mép bãi bùn.', status: 'TEXTBOOK' },
      { id: 'khi', name: 'Khỉ đuôi dài', latin: 'Macaca fascicularis', group: 'omnivore', zoneId: 'mangrove', x: 26, y: 40, path: [{ x: 26, y: 40 }, { x: 48, y: 26 }, { x: 26, y: 40 }], note: 'Ăn lá, quả, cua và trứng chim; hoạt động theo đàn.', status: 'TEXTBOOK' },
      { id: 'thoiloi', name: 'Cá thòi lòi', latin: 'Periophthalmus chrysospilos', group: 'omnivore', zoneId: 'mudflat', x: 78, y: 30, path: [{ x: 70, y: 26 }, { x: 88, y: 36 }, { x: 78, y: 30 }], note: 'Cá sống trên bãi bùn, ăn mùn và động vật nhỏ.', status: 'TEXTBOOK' },
      { id: 'cua', name: 'Cua biển', latin: 'Scylla paramamosain', group: 'carnivore', zoneId: 'creek', x: 40, y: 58, path: [{ x: 20, y: 58 }, { x: 66, y: 60 }, { x: 40, y: 58 }], note: 'Săn giáp xác nhỏ, cá và ăn xác; đào hang ở bãi bùn.', status: 'TEXTBOOK' },
      { id: 'tom', name: 'Tôm sú', latin: 'Penaeus monodon', group: 'detritivore', zoneId: 'creek', x: 60, y: 60, path: [{ x: 60, y: 60 }, { x: 30, y: 64 }, { x: 60, y: 60 }], note: 'Ăn mùn bã hữu cơ và sinh vật đáy; con mồi của cá và cua.', status: 'TEXTBOOK' },
      { id: 'raica', name: 'Rái cá mũi lông', latin: 'Lutra sumatrana', group: 'carnivore', zoneId: 'creek', x: 74, y: 62, path: [{ x: 74, y: 62 }, { x: 40, y: 64 }, { x: 74, y: 62 }], note: 'Săn cá và giáp xác; loài quý hiếm, được bảo tồn.', status: 'UNVERIFIED' },
    ],
    links: [
      { from: 'duoc', to: 'tom', type: 'decomposition', status: 'TEXTBOOK', note: 'Lá đước rụng phân huỷ thành mùn bã, nguồn thức ăn cho tôm và sinh vật đáy.' },
      { from: 'mam', to: 'khi', type: 'herbivory', status: 'TEXTBOOK', note: 'Khỉ ăn lá và quả mắm.' },
      { from: 'tom', to: 'cua', type: 'predation', status: 'TEXTBOOK', note: 'Cua biển ăn tôm và giáp xác nhỏ.' },
      { from: 'cua', to: 'khi', type: 'predation', status: 'TEXTBOOK', note: 'Khỉ đuôi dài bắt cua ở bãi bùn.' },
      { from: 'tom', to: 'raica', type: 'predation', status: 'UNVERIFIED', note: 'Rái cá ăn giáp xác và cá; tỉ lệ tôm trong khẩu phần chưa được định lượng tại Cần Giờ.' },
      { from: 'khi', to: 'raica', type: 'predation', status: 'UNVERIFIED', note: 'Không có đủ ghi nhận về rái cá săn khỉ; giữ ở mức chưa xác minh để học sinh không coi là dữ kiện.' },
    ],
    sources: [
      'Hồ sơ Khu dự trữ sinh quyển rừng ngập mặn Cần Giờ (UNESCO và ban quản lý).',
      'Tài liệu về sinh thái rừng ngập mặn và chuỗi dinh dưỡng mùn bã.',
    ],
  },
  bialowieza: {
    id: 'bialowieza',
    name: 'Rừng Białowieża',
    country: 'Ba Lan và Belarus',
    area: 'Khoảng 1.500 km² (phần được bảo vệ nghiêm ngặt khoảng 100 km²)',
    climate: 'Ôn đới lục địa, mùa đông lạnh có tuyết',
    summary:
      'Một trong những khu rừng nguyên sinh cuối cùng của châu Âu, có quần thể bò rừng châu Âu lớn nhất thế giới và nhiều loài gỗ lớn tuổi.',
    scope:
      'Mô hình thể hiện lưới thức ăn rừng hỗn hợp ôn đới; không mô phỏng chu trình tuyết hay biến động hạt giống theo năm.',
    caution:
      'Số liệu quần thể bò rừng phụ thuộc chương trình theo dõi; mô hình không dùng số liệu này để dự báo.',
    zones: [
      { id: 'oldforest', name: 'Rừng nguyên sinh', x: 2, y: 4, width: 62, height: 50, fill: '#c6f6d5', description: 'Rừng hỗn hợp sồi – trăn – thông, nhiều cây chết đứng và gỗ mục.' },
      { id: 'meadow', name: 'Đồng cỏ ven rừng', x: 66, y: 4, width: 30, height: 50, fill: '#fefcbf', description: 'Đồng cỏ mở, nơi bò rừng và hươu kiếm ăn.' },
      { id: 'deadwood', name: 'Gỗ mục và vũng nước', x: 2, y: 56, width: 40, height: 40, fill: '#e2e8f0', description: 'Cây đổ, gỗ mục — sinh cảnh của nấm, mối và côn trùng phân giải.' },
      { id: 'river', name: 'Sông rừng', x: 44, y: 56, width: 52, height: 40, fill: '#bee3f8', description: 'Sông nhỏ uốn khúc, hành lang di chuyển của thú lớn.' },
    ],
    species: [
      { id: 'soi', name: 'Sồi', latin: 'Quercus robur', group: 'producer', zoneId: 'oldforest', x: 18, y: 18, path: [], note: 'Cây gỗ lớn, quả là thức ăn quan trọng của thú trong mùa thu.', status: 'TEXTBOOK' },
      { id: 'thong', name: 'Thông', latin: 'Pinus sylvestris', group: 'producer', zoneId: 'oldforest', x: 40, y: 26, path: [], note: 'Cây lá kim, tạo tầng tán cao và bóng râm.', status: 'TEXTBOOK' },
      { id: 'huoudo', name: 'Hươu đỏ', latin: 'Cervus elaphus', group: 'herbivore', zoneId: 'meadow', x: 74, y: 24, path: [{ x: 74, y: 24 }, { x: 84, y: 34 }, { x: 70, y: 36 }, { x: 74, y: 24 }], note: 'Ăn cỏ, lá bụi và vỏ cây non; con mồi chính của sói.', status: 'TEXTBOOK' },
      { id: 'borung', name: 'Bò rừng châu Âu', latin: 'Bison bonasus', group: 'herbivore', zoneId: 'meadow', x: 82, y: 40, path: [{ x: 82, y: 40 }, { x: 70, y: 44 }, { x: 82, y: 40 }], note: 'Ăn cỏ và vỏ cây; quần thể được phục hồi nhờ chương trình bảo tồn.', status: 'TEXTBOOK' },
      { id: 'soirung', name: 'Sói', latin: 'Canis lupus', group: 'carnivore', zoneId: 'oldforest', x: 30, y: 42, path: [{ x: 30, y: 42 }, { x: 56, y: 30 }, { x: 30, y: 42 }], note: 'Săn theo đàn, chủ yếu hươu đỏ; ảnh hưởng đến hành vi kiếm ăn của con mồi.', status: 'TEXTBOOK' },
      { id: 'linhmieu', name: 'Linh miêu', latin: 'Lynx lynx', group: 'carnivore', zoneId: 'oldforest', x: 24, y: 30, path: [{ x: 24, y: 30 }, { x: 44, y: 40 }, { x: 24, y: 30 }], note: 'Săn một mình, bắt hươu non và thú nhỏ; cạnh tranh một phần với sói.', status: 'TEXTBOOK' },
      { id: 'gokien', name: 'Gõ kiến', latin: 'Dendrocopos major', group: 'omnivore', zoneId: 'deadwood', x: 20, y: 70, path: [{ x: 20, y: 70 }, { x: 34, y: 78 }, { x: 20, y: 70 }], note: 'Tìm ấu trùng trong gỗ mục; tạo lỗ làm tổ cho loài khác.', status: 'TEXTBOOK' },
      { id: 'nam', name: 'Nấm phân giải', latin: 'Fomes fomentarius', group: 'detritivore', zoneId: 'deadwood', x: 14, y: 82, path: [], note: 'Phân giải gỗ chết, đưa khoáng trở lại đất.', status: 'TEXTBOOK' },
    ],
    links: [
      { from: 'soi', to: 'huoudo', type: 'herbivory', status: 'TEXTBOOK', note: 'Hươu đỏ ăn quả sồi, lá và vỏ non.' },
      { from: 'thong', to: 'borung', type: 'herbivory', status: 'TEXTBOOK', note: 'Bò rừng bóc vỏ và ăn lá cây non.' },
      { from: 'huoudo', to: 'soirung', type: 'predation', status: 'TEXTBOOK', note: 'Sói săn hươu đỏ, ưu tiên cá thể yếu.' },
      { from: 'huoudo', to: 'linhmieu', type: 'predation', status: 'TEXTBOOK', note: 'Linh miêu săn hươu non và thú nhỏ.' },
      { from: 'nam', to: 'gokien', type: 'decomposition', status: 'UNVERIFIED', note: 'Gõ kiến ăn ấu trùng côn trùng trong gỗ mục chứ không ăn nấm trực tiếp; quan hệ là gián tiếp, chưa đủ dữ kiện.' },
      { from: 'soi', to: 'nam', type: 'decomposition', status: 'TEXTBOOK', note: 'Xác thú chết được nấm và vi sinh vật phân giải trả khoáng cho đất.' },
      { from: 'borung', to: 'soirung', type: 'predation', status: 'UNVERIFIED', note: 'Sói hiếm khi săn bò rừng trưởng thành; chỉ ghi nhận với con non, chưa đủ để mô hình hoá.' },
    ],
    sources: [
      'Tài liệu của Ban quản lý Vườn quốc gia Białowieża (diện tích, phân vùng).',
      'Nghiên cứu về chương trình phục hồi bò rừng châu Âu và tác động của sói lên hươu đỏ.',
    ],
  },
};

export const ECOSYSTEM_ORDER = ['cattien', 'serengeti', 'cangio', 'bialowieza'];

export function getEcosystem(id: string): EcosystemSpec {
  return ECOSYSTEMS[id] ?? ECOSYSTEMS.cattien;
}

export function speciesById(ecosystem: EcosystemSpec, id: string): SpeciesNode | undefined {
  return ecosystem.species.find((species) => species.id === id);
}

export function verifiedLinks(ecosystem: EcosystemSpec): TrophicLink[] {
  return ecosystem.links.filter((link) => link.status !== 'UNVERIFIED');
}

export function unverifiedLinks(ecosystem: EcosystemSpec): TrophicLink[] {
  return ecosystem.links.filter((link) => link.status === 'UNVERIFIED');
}
