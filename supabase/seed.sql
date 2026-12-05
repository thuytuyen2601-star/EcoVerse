-- ECO-LAB content seed. Safe to re-run: uses upsert on stable IDs.
insert into public.modules (id,title,description,status,sort_order) values
('A','Ổ sinh thái','Giới hạn sinh thái, sử dụng nguồn sống, chồng lấp và phân hóa ổ sinh thái.','available',1),
('B','Quan hệ sinh thái','Các quan hệ hỗ trợ và đối kháng trong quần xã.','in-progress',2),
('C','Khám phá loài và tương tác','Sinh vật, tập tính, nguồn thức ăn và tương tác với môi trường.','in-progress',3),
('D','Hệ sinh thái','Bản đồ sinh thái, nhóm sinh vật, dòng năng lượng và mạng lưới thức ăn.','in-progress',4)
on conflict (id) do update set title=excluded.title, description=excluded.description, sort_order=excluded.sort_order;

insert into public.lessons (id,module_id,title,subtitle,status,sort_order) values
('A01','A','Ổ sinh thái theo một nhân tố','Khảo sát nhiệt độ và mức độ phù hợp','available',1),
('A02','A','Ổ sinh thái theo nhiều nhân tố','Tìm hiểu giới hạn tổng hợp','available',2),
('A03','A','Đường cong sử dụng nguồn sống','Đọc và phân tích mức độ sử dụng tài nguyên','available',3),
('A04','A','Sự chồng lấp ổ sinh thái','Đối chiếu hai loài và vùng sử dụng nguồn sống','available',4),
('A05','A','Cạnh tranh nguồn sống giới hạn','Khảo sát tác động khi nguồn sống khan hiếm','available',5),
('A06','A','Phân hóa ổ sinh thái','So sánh biểu đồ trước và sau sự thay đổi','available',6),
('A07','A','Tổng kết và vận dụng','Vận dụng kiến thức vào tình huống sinh thái','available',7),
('B01','B','Quan hệ hỗ trợ','Cộng sinh, hợp tác và hội sinh','in-progress',1),
('B02','B','Quan hệ đối kháng','Cạnh tranh, kí sinh và sinh vật ăn sinh vật','in-progress',2),
('B03','B','Ức chế – cảm nhiễm','Tác động bất lợi giữa các loài','planned',3),
('C01','C','Bọ rùa sáu đốm','Vòng đời và tập tính ăn rệp','in-progress',1),
('C02','C','Tương tác sinh vật – nguồn sống','Tìm kiếm, tiếp cận và sử dụng tài nguyên','planned',2),
('C03','C','Biến động nguồn sống','Theo dõi tài nguyên qua thời gian mô phỏng','planned',3),
('D01','D','Rừng nhiệt đới Cát Tiên','Hệ sinh thái rừng nhiệt đới Việt Nam','in-progress',1),
('D02','D','Đồng cỏ Serengeti','Quan hệ giữa các loài ăn cỏ và thú săn mồi','planned',2),
('D03','D','Rừng ngập mặn Cần Giờ','Sinh vật và mạng lưới thức ăn vùng triều','planned',3),
('D04','D','Rừng ôn đới Białowieża','Phân bố sinh vật và quan hệ dinh dưỡng','planned',4)
on conflict (id) do update set module_id=excluded.module_id,title=excluded.title,subtitle=excluded.subtitle,sort_order=excluded.sort_order;
