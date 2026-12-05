import type { DataStatus } from '../types';

/**
 * MODULE B – QUAN HỆ SINH THÁI.
 *
 * Mỗi quan hệ được mô tả bằng sáu thành phần bắt buộc: sinh vật tham gia,
 * điều kiện xảy ra, cách thức tương tác, tác động lên từng sinh vật, kết quả
 * quan sát được và nhiệm vụ giúp học sinh phân biệt. Dấu +/– chỉ là ký hiệu
 * tóm tắt; nội dung tương tác thực tế nằm trong các trường văn bản.
 */

export type InteractionId =
  | 'mutualism'
  | 'cooperation'
  | 'commensalism'
  | 'competition'
  | 'parasitism'
  | 'predation'
  | 'amensalism';

export type InteractionGroup = 'support' | 'antagonism';

export type EffectSign = '+' | '-' | '0';

export interface InteractionEffect {
  sign: EffectSign;
  /** Giải thích tác động bằng lời, không chỉ dùng dấu. */
  detail: string;
}

export interface InteractionModel {
  /** Tốc độ tăng trưởng nội tại của sinh vật A và B. */
  rA: number;
  rB: number;
  /** Sức chứa của môi trường cho mỗi sinh vật khi không có sinh vật kia. */
  kA: number;
  kB: number;
  /**
   * Hệ số ảnh hưởng: alphaAB là ảnh hưởng của B lên A.
   * Giá trị âm = có lợi (làm tăng sức chứa hiệu dụng); dương = bất lợi.
   */
  alphaAB: number;
  alphaBA: number;
  /** Tỉ lệ chết nền của sinh vật A (dùng cho kí sinh). */
  mortalityA?: number;
  /** Hiệu lực gây hại của kí sinh trên vật chủ. */
  virulence?: number;
  /** Hiệu suất chuyển hoá của vật ăn thịt. */
  conversion?: number;
  /** Tỉ lệ chết của vật ăn thịt khi không có mồi. */
  predatorMortality?: number;
  /** Tốc độ bắt gặp mồi của vật ăn thịt. */
  attackRate?: number;
}

export interface InteractionSpec {
  id: InteractionId;
  name: string;
  group: InteractionGroup;
  /** Tên hai sinh vật tham gia (sinh vật A, sinh vật B). */
  participants: string;
  /** Ví dụ cụ thể dùng trong mô phỏng. */
  example: string;
  conditions: string;
  mechanism: string;
  effectA: InteractionEffect;
  effectB: InteractionEffect;
  observable: string[];
  /** Nhiệm vụ giúp học sinh phân biệt quan hệ này với quan hệ dễ nhầm. */
  distinguishTask: string;
  confusableWith: string;
  /** Vì sao hai quan hệ dễ nhầm và cần bằng chứng gì. */
  evidenceNeeded: string;
  model: InteractionModel;
  dataStatus: DataStatus;
}

export const INTERACTIONS: Record<InteractionId, InteractionSpec> = {
  mutualism: {
    id: 'mutualism',
    name: 'Cộng sinh',
    group: 'support',
    participants: 'Sinh vật A: vi khuẩn cố định đạm trong nốt sần rễ. Sinh vật B: cây họ Đậu.',
    example: 'Vi khuẩn Rhizobium trong nốt sần rễ cây họ Đậu (ví dụ cây đậu tương).',
    conditions:
      'Hai loài sống tiếp xúc trực tiếp trong thời gian dài; đất thiếu đạm dễ tiêu và cây cung cấp được carbohydrate cho vi khuẩn. Nếu đất giàu đạm, mức cộng sinh giảm vì lợi ích của cây giảm.',
    mechanism:
      'Vi khuẩn xâm nhập rễ, tạo nốt sần và khử N₂ thành dạng đạm cây hấp thụ được. Cây chuyển sản phẩm quang hợp cho vi khuẩn. Hai loài trao đổi chất trực tiếp, mỗi bên cung cấp cho bên kia một nguồn mà bên kia không tự tạo được trong điều kiện đó.',
    effectA: {
      sign: '+',
      detail:
        'Vi khuẩn nhận được nguồn carbon và nơi ở được bảo vệ; sinh khối và khả năng sinh sản tăng so với khi sống tự do trong đất.',
    },
    effectB: {
      sign: '+',
      detail:
        'Cây nhận thêm đạm dễ tiêu, tăng sinh trưởng và hàm lượng protein khi đất thiếu đạm; đổi lại cây mất một phần sản phẩm quang hợp.',
    },
    observable: [
      'Quần thể hai loài cùng tăng nhanh hơn khi đứng riêng (so sánh với lần chạy đối chứng).',
      'Khi tăng “chi phí” phía cây, tốc độ tăng của cả hai đều giảm — lợi ích không miễn phí.',
      'Nốt sần xuất hiện ở rễ; mật độ vi khuẩn trong đất quanh rễ cao hơn vùng đối chứng.',
    ],
    distinguishTask:
      'Cộng sinh khác hợp tác ở mức độ phụ thuộc: hãy tìm một mức “chi phí” mà khi tách rời, một trong hai loài không thể duy trì quần thể. Ghi lại mức đó.',
    confusableWith: 'Hợp tác (hai loài cùng có lợi nhưng không bắt buộc) và hội sinh (một bên có lợi, bên kia không đổi).',
    evidenceNeeded:
      'Cần bằng chứng hai loài tiếp xúc trực tiếp, trao đổi chất và mỗi bên có lợi ích đo được; cần cả thí nghiệm tách rời để chứng minh mức phụ thuộc.',
    model: { rA: 0.38, rB: 0.32, kA: 100, kB: 100, alphaAB: -0.55, alphaBA: -0.5 },
    dataStatus: 'ASSUMED',
  },
  cooperation: {
    id: 'cooperation',
    name: 'Hợp tác',
    group: 'support',
    participants: 'Sinh vật A: đàn trâu rừng. Sinh vật B: chim sáo mỏ đỏ (ăn côn trùng trên lưng trâu).',
    example: 'Trâu rừng và chim sáo bắt côn trùng trên cơ thể trâu.',
    conditions:
      'Hai loài gặp nhau thường xuyên nhưng không sống gắn bó bắt buộc; có côn trùng kí sinh trên da trâu và chim cần thức ăn. Khi mật độ côn trùng thấp, lợi ích giảm.',
    mechanism:
      'Chim bắt côn trùng kí sinh và ve trên da trâu; trâu được làm sạch kí sinh, chim có nguồn thức ăn. Không bên nào phụ thuộc hoàn toàn vào bên kia: cả hai vẫn tồn tại khi tách rời.',
    effectA: {
      sign: '+',
      detail:
        'Trâu giảm kí sinh trên da, ít bệnh hơn và giảm mất năng lượng; lợi ích rõ hơn khi mật độ ve, mòng cao.',
    },
    effectB: {
      sign: '+',
      detail: 'Chim có nguồn thức ăn ổn định và dễ kiếm, tăng khả năng sống sót trong mùa khan thức ăn.',
    },
    observable: [
      'Hai quần thể đều tăng so với đối chứng nhưng mức tăng nhỏ hơn cộng sinh.',
      'Khi giảm mật độ côn trùng (giảm lợi ích), mức tăng của chim giảm rõ hơn của trâu.',
      'Tách rời hai loài: cả hai vẫn duy trì được quần thể — đây là điểm khác cộng sinh.',
    ],
    distinguishTask:
      'Chạy mô phỏng ở mức lợi ích thấp và cao. Ở mức nào thì hai loài vẫn tồn tại khi tách rời? Ghi lại để phân biệt hợp tác với cộng sinh.',
    confusableWith: 'Cộng sinh (bắt buộc) và hội sinh (một bên không được lợi).',
    evidenceNeeded:
      'Cần chứng minh cả hai bên cùng có lợi nhưng không phụ thuộc: thí nghiệm tách rời vẫn cho hai quần thể tồn tại.',
    model: { rA: 0.3, rB: 0.42, kA: 100, kB: 100, alphaAB: -0.28, alphaBA: -0.3 },
    dataStatus: 'ASSUMED',
  },
  commensalism: {
    id: 'commensalism',
    name: 'Hội sinh',
    group: 'support',
    participants: 'Sinh vật A: cây lớn (cây gỗ trong rừng). Sinh vật B: cây phong lan sống bám trên thân cây.',
    example: 'Phong lan bám trên thân cây gỗ để lấy ánh sáng, không lấy chất dinh dưỡng từ cây.',
    conditions:
      'Cây lớn đủ cao để phong lan tiếp cận ánh sáng; độ ẩm không khí đủ cho rễ phong lan hút nước. Cây lớn không bị mất chất dinh dưỡng đáng kể.',
    mechanism:
      'Phong lan bám vào vỏ cây, rễ hút ẩm từ không khí và mùn bám trên vỏ; cây lớn chỉ cung cấp giá thể và độ cao, không cung cấp dinh dưỡng cho phong lan.',
    effectA: {
      sign: '0',
      detail:
        'Cây lớn gần như không đổi: không mất dinh dưỡng cho phong lan. Ở mật độ bám rất cao có thể giảm nhẹ khả năng quang hợp do che bớt ánh sáng — mô phỏng cho thấy mức này rất nhỏ.',
    },
    effectB: {
      sign: '+',
      detail: 'Phong lan có vị trí cao hơn, nhận nhiều ánh sáng và ít cạnh tranh với thực vật tầng dưới.',
    },
    observable: [
      'Quần thể phong lan tăng so với đối chứng, còn cây lớn gần như trùng đường đối chứng.',
      'Tăng mật độ vật bám đến mức rất cao mới thấy tác động nhỏ lên cây lớn.',
      'Khi chuyển phong lan xuống đất (không có giá thể), sức sống giảm mạnh.',
    ],
    distinguishTask:
      'So sánh hai lần chạy: hội sinh và kí sinh. Ở hội sinh, đường của sinh vật A phải gần như không đổi. Hãy tìm ngưỡng mật độ mà tác động lên A bắt đầu xuất hiện và giải thích.',
    confusableWith: 'Kí sinh (gây hại cho vật chủ) và cộng sinh (cả hai cùng có lợi).',
    evidenceNeeded:
      'Cần đo được lợi ích cho B và chứng minh A không bị mất chất dinh dưỡng: so sánh sinh khối, sinh sản của A có và không có B.',
    model: { rA: 0.18, rB: 0.36, kA: 100, kB: 100, alphaAB: 0, alphaBA: -0.34 },
    dataStatus: 'ASSUMED',
  },
  competition: {
    id: 'competition',
    name: 'Cạnh tranh',
    group: 'antagonism',
    participants: 'Sinh vật A: cỏ voi. Sinh vật B: cỏ lúa mì dại cùng tầng đất và cùng nhu cầu nước, khoáng.',
    example: 'Hai loài cỏ cùng mọc trên một mảnh đất, cùng hút nước và khoáng trong tầng đất mặt.',
    conditions:
      'Cả hai loài cùng sử dụng một nguồn sống bị giới hạn (nước, khoáng, ánh sáng). Nếu nguồn sống dư thừa, cạnh tranh gần như không xuất hiện dù ổ sinh thái chồng lấp.',
    mechanism:
      'Mỗi cá thể lấy đi phần nước và khoáng mà cá thể loài kia cũng cần. Tổng nhu cầu vượt lượng cung nên phần được đáp ứng của cả hai giảm; cây yếu hơn giảm sinh trưởng và sinh sản.',
    effectA: {
      sign: '-',
      detail: 'Cỏ voi nhận ít nước và khoáng hơn, tốc độ tăng trưởng và sinh khối giảm so với khi mọc một mình.',
    },
    effectB: {
      sign: '-',
      detail: 'Cỏ lúa mì dại cũng giảm tăng trưởng vì mất nguồn sống vào cỏ voi — cả hai bên đều bất lợi.',
    },
    observable: [
      'Cả hai đường quần thể đều nằm dưới đường đối chứng.',
      'Khi tăng lượng nước và khoáng cung cấp, khoảng cách so với đối chứng thu hẹp.',
      'Mức bất lợi phụ thuộc vào sự chồng lấp nhu cầu, không phụ thuộc vào “dấu trừ” hình thức.',
    ],
    distinguishTask:
      'Tăng dần nguồn sống cung cấp. Tìm mức mà tác động bất lợi gần như biến mất. Ghi lại để chứng minh cạnh tranh cần nguồn sống bị giới hạn.',
    confusableWith: 'Ức chế – cảm nhiễm (một bên gây hại chủ động bằng chất tiết, không phải do chia sẻ nguồn sống).',
    evidenceNeeded:
      'Cần ba bằng chứng: nguồn sống chung bị giới hạn, cả hai loài cùng khai thác, và có tác động bất lợi đo được lên cả hai (hoặc lên bên yếu hơn).',
    model: { rA: 0.34, rB: 0.36, kA: 100, kB: 100, alphaAB: 0.85, alphaBA: 0.8 },
    dataStatus: 'ASSUMED',
  },
  parasitism: {
    id: 'parasitism',
    name: 'Kí sinh',
    group: 'antagonism',
    participants: 'Sinh vật A: rận (vật kí sinh). Sinh vật B: chim (vật chủ).',
    example: 'Rận hút máu và sống trên cơ thể chim.',
    conditions:
      'Vật kí sinh tiếp xúc thường xuyên với vật chủ và vật chủ có đủ nguồn sống để duy trì; mật độ vật chủ đủ cao để kí sinh lây lan.',
    mechanism:
      'Rận bám trên da, hút máu và đẻ trứng trên lông chim. Rận lấy dinh dưỡng trực tiếp từ vật chủ nhưng không giết vật chủ ngay; vật chủ mất máu, ngứa, giảm sức sống.',
    effectA: {
      sign: '+',
      detail: 'Rận được cung cấp máu và nơi sống ổn định, sinh sản nhanh khi mật độ vật chủ cao.',
    },
    effectB: {
      sign: '-',
      detail: 'Chim mất máu, bị kích thích, giảm khả năng kiếm ăn và sinh sản; mức hại tăng theo số lượng kí sinh.',
    },
    observable: [
      'Quần thể kí sinh tăng, quần thể vật chủ nằm dưới đường đối chứng.',
      'Khi tăng hiệu lực gây hại (virulence), vật chủ giảm mạnh và sau đó kí sinh cũng giảm vì thiếu vật chủ.',
      'Vật chủ không bị tiêu diệt hoàn toàn trong mô hình — kí sinh thường không giết vật chủ ngay.',
    ],
    distinguishTask:
      'So sánh kí sinh với sinh vật ăn sinh vật: tăng dần hiệu lực gây hại. Quan sát xem vật chủ có bị ăn hoàn toàn không, và kí sinh có chết theo khi vật chủ biến mất không.',
    confusableWith: 'Sinh vật ăn sinh vật (con mồi bị giết và tiêu thụ) và hội sinh (không gây hại).',
    evidenceNeeded:
      'Cần chứng minh quan hệ dinh dưỡng kéo dài trên cơ thể vật chủ, vật chủ vẫn sống trong thời gian dài và bị giảm sức sống; đo tải kí sinh và sức sinh sản của vật chủ.',
    model: {
      rA: 0.45,
      rB: 0.3,
      kA: 100,
      kB: 120,
      alphaAB: 0,
      alphaBA: 0,
      mortalityA: 0.16,
      virulence: 0.012,
    },
    dataStatus: 'ASSUMED',
  },
  predation: {
    id: 'predation',
    name: 'Sinh vật ăn sinh vật',
    group: 'antagonism',
    participants: 'Sinh vật A: cáo đỏ (vật ăn thịt). Sinh vật B: thỏ (con mồi).',
    example: 'Cáo đỏ săn thỏ trong một khu rừng.',
    conditions:
      'Có con mồi với mật độ đủ để cáo gặp và bắt; vật ăn thịt có khả năng bắt mồi. Khi mật độ mồi quá thấp, chi phí tìm kiếm lớn hơn lợi ích.',
    mechanism:
      'Cáo tìm, bắt và tiêu thụ thỏ. Thỏ bị chết và chuyển năng lượng sang cáo. Số lượng cáo phụ thuộc số lượng thỏ; số lượng thỏ bị giảm bởi cáo.',
    effectA: {
      sign: '+',
      detail: 'Cáo nhận năng lượng từ thỏ, tăng khả năng sinh sản và duy trì quần thể khi mật độ mồi cao.',
    },
    effectB: {
      sign: '-',
      detail: 'Thỏ bị chết do bị ăn thịt, mật độ giảm; mức giảm phụ thuộc tốc độ bắt gặp mồi của cáo.',
    },
    observable: [
      'Hai đường quần thể dao động lệch pha: đỉnh của cáo xuất hiện sau đỉnh của thỏ.',
      'Khi tăng tốc độ bắt mồi, biên độ dao động lớn hơn và mồi có thể giảm rất sâu.',
      'Khi mồi về 0, vật ăn thịt suy giảm theo vì thiếu năng lượng.',
    ],
    distinguishTask:
      'Chạy ở hai tốc độ bắt mồi khác nhau. Đo độ trễ giữa đỉnh mồi và đỉnh vật ăn thịt. Ghi lại để phân biệt với kí sinh (không có dao động lệch pha điển hình và con mồi bị giết).',
    confusableWith: 'Kí sinh (vật chủ không bị giết ngay) và ức chế – cảm nhiễm (không tiêu thụ).',
    evidenceNeeded:
      'Cần bằng chứng tiêu thụ trực tiếp: quan sát săn bắt, phân tích thức ăn trong dạ dày, hoặc dấu vết con mồi; kèm số liệu biến động hai quần thể theo thời gian.',
    model: {
      rA: 0.22,
      rB: 0.5,
      kA: 60,
      kB: 200,
      alphaAB: 0,
      alphaBA: 0,
      attackRate: 0.012,
      conversion: 0.22,
      predatorMortality: 0.24,
    },
    dataStatus: 'ASSUMED',
  },
  amensalism: {
    id: 'amensalism',
    name: 'Ức chế – cảm nhiễm',
    group: 'antagonism',
    participants:
      'Sinh vật A: nấm Penicillium tiết penicillin. Sinh vật B: vi khuẩn trong cùng môi trường nuôi cấy.',
    example: 'Nấm Penicillium tiết chất kháng sinh ức chế vi khuẩn xung quanh (nhiễm độc môi trường).',
    conditions:
      'Hai loài cùng môi trường, nấm tiết đủ nồng độ chất ức chế; vi khuẩn nhạy cảm với chất đó. Nếu vi khuẩn kháng thuốc, tác động biến mất.',
    mechanism:
      'Nấm tiết penicillin vào môi trường, chất này ức chế tổng hợp thành tế bào của vi khuẩn. Nấm không dùng vi khuẩn làm thức ăn và không nhận lợi ích trực tiếp từ vi khuẩn; vi khuẩn bị hại do chất tiết.',
    effectA: {
      sign: '0',
      detail:
        'Nấm không được lợi trực tiếp từ vi khuẩn: chất tiết ra để cạnh tranh không gian và nguồn dinh dưỡng chứ không phải để tiêu thụ vi khuẩn. Đường quần thể nấm gần như trùng đối chứng.',
    },
    effectB: {
      sign: '-',
      detail: 'Vi khuẩn bị ức chế sinh trưởng hoặc chết; mức giảm phụ thuộc nồng độ chất ức chế và độ nhạy cảm.',
    },
    observable: [
      'Đường nấm gần như không đổi; đường vi khuẩn thấp hơn rõ rệt so với đối chứng.',
      'Khi tăng nồng độ chất ức chế, vi khuẩn giảm mạnh nhưng nấm không tăng theo.',
      'Vùng ức chế (vòng tròn trong suốt quanh khuẩn lạc) quan sát được trên đĩa Petri.',
    ],
    distinguishTask:
      'So sánh ức chế – cảm nhiễm với cạnh tranh: ở đây một bên không bị ảnh hưởng và bên kia bị hại do chất tiết. Hãy chứng minh bằng cách kiểm tra đường quần thể của sinh vật A có đổi theo sinh vật B hay không.',
    confusableWith: 'Cạnh tranh (cả hai bên cùng bị hại do chia sẻ nguồn sống) và kí sinh (một bên có lợi).',
    evidenceNeeded:
      'Cần chứng minh chất tiết từ A gây ức chế B (thí nghiệm dịch lọc), và A không nhận lợi ích từ B (không tăng khi có B).',
    model: { rA: 0.26, rB: 0.45, kA: 100, kB: 100, alphaAB: 0, alphaBA: 0.9 },
    dataStatus: 'ASSUMED',
  },
};

export const INTERACTION_ORDER: InteractionId[] = [
  'mutualism',
  'cooperation',
  'commensalism',
  'competition',
  'parasitism',
  'predation',
  'amensalism',
];

export const SUPPORT_INTERACTIONS: InteractionId[] = ['mutualism', 'cooperation', 'commensalism'];
export const ANTAGONISTIC_INTERACTIONS: InteractionId[] = [
  'competition',
  'parasitism',
  'predation',
  'amensalism',
];

export function getInteraction(id: string): InteractionSpec {
  return INTERACTIONS[id as InteractionId] ?? INTERACTIONS.mutualism;
}

export function effectSummary(spec: InteractionSpec): string {
  return `A (${spec.effectA.sign}) · B (${spec.effectB.sign})`;
}

export function interactionOptions(ids: InteractionId[]): { value: string; label: string }[] {
  return ids.map((id) => ({ value: id, label: INTERACTIONS[id].name }));
}
