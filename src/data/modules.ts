import type { ModuleDefinition } from '../types';

/**
 * Learning map of EcoVerse. Modules A–D are always visible; units that are not
 * finished yet are published with the "Đang phát triển" status instead of being
 * hidden or replaced with placeholder content.
 */
export const modules: ModuleDefinition[] = [
  {
    id: 'A',
    title: 'Ổ sinh thái',
    subtitle: 'Niche ecology',
    description:
      'Khám phá giới hạn sinh thái, ổ sinh thái chung từ nhiều nhân tố, sự chồng lấp, cạnh tranh và phân li ổ sinh thái qua ba bài học thống nhất.',
    status: 'available',
    units: [
      {
        id: 'A01',
        title: 'Khám phá ổ sinh thái',
        subtitle: 'Một nhân tố sinh thái và ổ sinh thái chung từ nhiều nhân tố',
        status: 'available',
      },
      {
        id: 'A02',
        title: 'Chồng lấp, cạnh tranh và phân li ổ sinh thái',
        subtitle: 'Chuỗi 4 nhiệm vụ: chồng lấp → cạnh tranh → hệ quả → tiến hoá',
        status: 'available',
      },
      {
        id: 'A03',
        title: 'Khám phá và vận dụng',
        subtitle: 'Bọ rùa sáu đốm (Menochilus sexmaculatus) và tình huống thực tiễn',
        status: 'available',
      },
    ],
  },
  {
    id: 'B',
    title: 'Quan hệ sinh thái',
    subtitle: 'Ecological interactions',
    description:
      'Khám phá các mối quan hệ hỗ trợ và đối kháng giữa các loài trong quần xã, kèm yêu cầu bằng chứng trước khi kết luận.',
    status: 'available',
    units: [
      { id: 'B01', title: 'Quan hệ hỗ trợ', subtitle: 'Cộng sinh, hợp tác và hội sinh', status: 'available' },
      { id: 'B02', title: 'Quan hệ đối kháng', subtitle: 'Cạnh tranh, kí sinh và sinh vật ăn sinh vật', status: 'available' },
      { id: 'B03', title: 'Ức chế – cảm nhiễm', subtitle: 'Phân biệt bảy kiểu quan hệ bằng bằng chứng', status: 'available' },
    ],
  },
  {
    id: 'C',
    title: 'Khám phá loài và tương tác',
    subtitle: 'Species & interactions',
    description:
      'Quan sát sinh vật, tập tính, nguồn thức ăn và cách chúng tương tác với môi trường sống trong không gian mô phỏng.',
    status: 'available',
    units: [
      { id: 'C01', title: 'Bọ rùa sáu đốm', subtitle: 'Hình thái, vòng đời và ảnh hưởng nhiệt độ', status: 'available' },
      { id: 'C02', title: 'Sức ăn và nguồn thức ăn', subtitle: 'So sánh sức ăn giữa các giai đoạn', status: 'available' },
      { id: 'C03', title: 'Tương tác sinh vật – môi trường', subtitle: 'Độ ẩm, cây chủ và hiệu quả tìm mồi', status: 'available' },
    ],
  },
  {
    id: 'D',
    title: 'Hệ sinh thái',
    subtitle: 'Ecosystem explorer',
    description:
      'Khám phá bản đồ sinh thái, các nhóm sinh vật, dòng năng lượng và mạng lưới thức ăn của những hệ sinh thái tiêu biểu.',
    status: 'available',
    units: [
      { id: 'D01', title: 'Rừng nhiệt đới Cát Tiên', subtitle: 'Hệ sinh thái rừng nhiệt đới Việt Nam', status: 'available' },
      { id: 'D02', title: 'Đồng cỏ Serengeti', subtitle: 'Quan hệ giữa loài ăn cỏ và thú săn mồi', status: 'available' },
      { id: 'D03', title: 'Rừng ngập mặn Cần Giờ', subtitle: 'Sinh vật và mạng lưới thức ăn vùng triều', status: 'available' },
      { id: 'D04', title: 'Rừng ôn đới Białowieża', subtitle: 'Phân bố sinh vật và quan hệ dinh dưỡng', status: 'available' },
    ],
  },
];

export const totalUnits = modules.reduce((sum, module) => sum + module.units.length, 0);
export const availableUnits = modules.reduce(
  (sum, module) => sum + module.units.filter((unit) => unit.status === 'available').length,
  0,
);
