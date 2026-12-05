import type { ModuleDefinition } from '../types';
export const modules:ModuleDefinition[] = [
 {id:'A',title:'Ổ sinh thái',subtitle:'Niche ecology',description:'Khám phá giới hạn sinh thái, vùng sử dụng nguồn sống, sự chồng lấp và phân hóa ổ sinh thái.',status:'available',units:[
  {id:'A01',title:'Ổ sinh thái theo một nhân tố',subtitle:'Khảo sát nhiệt độ và mức độ phù hợp',status:'available'},
  {id:'A02',title:'Ổ sinh thái theo nhiều nhân tố',subtitle:'Tìm hiểu giới hạn tổng hợp',status:'available'},
  {id:'A03',title:'Đường cong sử dụng nguồn sống',subtitle:'Đọc và phân tích mức độ sử dụng tài nguyên',status:'available'},
  {id:'A04',title:'Sự chồng lấp ổ sinh thái',subtitle:'Đối chiếu hai loài và vùng sử dụng nguồn sống',status:'available'},
  {id:'A05',title:'Cạnh tranh nguồn sống giới hạn',subtitle:'Khảo sát tác động khi nguồn sống khan hiếm',status:'available'},
  {id:'A06',title:'Phân hóa ổ sinh thái',subtitle:'So sánh biểu đồ trước và sau sự thay đổi',status:'available'},
  {id:'A07',title:'Tổng kết và vận dụng',subtitle:'Vận dụng kiến thức vào tình huống sinh thái',status:'available'},
 ]},
 {id:'B',title:'Quan hệ sinh thái',subtitle:'Ecological interactions',description:'Khám phá các mối quan hệ hỗ trợ và đối kháng giữa các loài trong quần xã.',status:'in-progress',units:[
  {id:'B01',title:'Quan hệ hỗ trợ',subtitle:'Cộng sinh, hợp tác và hội sinh',status:'in-progress'},
  {id:'B02',title:'Quan hệ đối kháng',subtitle:'Cạnh tranh, kí sinh và sinh vật ăn sinh vật',status:'in-progress'},
  {id:'B03',title:'Ức chế – cảm nhiễm',subtitle:'Tác động bất lợi giữa các loài',status:'planned'},
 ]},
 {id:'C',title:'Khám phá loài và tương tác',subtitle:'Species & interactions',description:'Quan sát sinh vật, tập tính, nguồn thức ăn và sự tương tác trong môi trường sống.',status:'in-progress',units:[
  {id:'C01',title:'Bọ rùa sáu đốm',subtitle:'Vòng đời và tập tính ăn rệp',status:'in-progress'},
  {id:'C02',title:'Tương tác sinh vật – nguồn sống',subtitle:'Tìm kiếm, tiếp cận và sử dụng tài nguyên',status:'planned'},
  {id:'C03',title:'Biến động nguồn sống',subtitle:'Theo dõi tài nguyên qua thời gian mô phỏng',status:'planned'},
 ]},
 {id:'D',title:'Hệ sinh thái',subtitle:'Ecosystem explorer',description:'Khám phá bản đồ sinh thái, các nhóm sinh vật, dòng năng lượng và mạng lưới thức ăn.',status:'in-progress',units:[
  {id:'D01',title:'Rừng nhiệt đới Cát Tiên',subtitle:'Hệ sinh thái rừng nhiệt đới Việt Nam',status:'in-progress'},
  {id:'D02',title:'Đồng cỏ Serengeti',subtitle:'Quan hệ giữa các loài ăn cỏ và thú săn mồi',status:'planned'},
  {id:'D03',title:'Rừng ngập mặn Cần Giờ',subtitle:'Sinh vật và mạng lưới thức ăn vùng triều',status:'planned'},
  {id:'D04',title:'Rừng ôn đới Białowieża',subtitle:'Phân bố sinh vật và quan hệ dinh dưỡng',status:'planned'},
 ]},
];
