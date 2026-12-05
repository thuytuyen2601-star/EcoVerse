import test from 'node:test';
import assert from 'node:assert/strict';
import { learningScripts } from './learning.ts';
import { modules } from './modules.ts';

const UNITS = ['A01', 'A02', 'A03'];

test('Module A chỉ còn ba bài và mỗi bài có tiến trình 8 bước', () => {
  const moduleA = modules.find((item) => item.id === 'A');
  assert.ok(moduleA);
  assert.deepEqual(
    moduleA.units.map((unit) => unit.id),
    UNITS,
    'Module A chỉ được hiển thị A01–A03; A04–A07 cũ đã được gộp',
  );

  for (const unitId of UNITS) {
    const script = learningScripts[unitId];
    assert.ok(script, `${unitId} cần có kịch bản học tập`);
    assert.equal(script.unitId, unitId);

    for (const [field, value] of [
      ['mission', script.mission],
      ['action', script.action],
      ['record', script.record],
      ['conclude', script.conclude],
      ['knowledge', script.knowledge],
      ['apply', script.apply],
    ] as const) {
      assert.ok(value.trim().length > 30, `${unitId}.${field} phải là hướng dẫn cụ thể`);
    }

    assert.ok(script.observe.length >= 2, `${unitId} cần câu hỏi quan sát`);
    assert.ok(script.analyze.length >= 2, `${unitId} cần câu hỏi phân tích`);
    for (const question of script.analyze) {
      assert.ok(question.includes('?'), `${unitId}: câu hỏi phân tích phải là câu hỏi`);
    }
    for (const item of script.observe) {
      assert.ok(item.trim().length > 15, `${unitId}: nội dung quan sát phải cụ thể`);
    }

    assert.equal(script.hints.length, 3, `${unitId} cần gợi ý theo ba mức độ`);
    assert.ok(script.minInteractions >= 3, `${unitId} phải yêu cầu thao tác trước khi ghi nhận`);
    assert.ok(script.textbook.trim().length > 0, `${unitId} cần nguồn sách giáo khoa`);
  }
});

test('A01 gộp ổ sinh thái một nhân tố và ổ sinh thái chung từ nhiều nhân tố', () => {
  const script = learningScripts.A01;
  const text = [script.mission, script.action, script.knowledge, ...script.observe].join(' ');
  assert.match(text, /nhiệt độ/i, 'A01 phải khảo sát ổ sinh thái theo một nhân tố');
  assert.match(text, /độ ẩm/i, 'A01 phải dựng ổ sinh thái chung từ nhiều nhân tố');
});

test('A02 là chuỗi bốn nhiệm vụ nối tiếp, đúng thứ tự và đúng nội dung', () => {
  const script = learningScripts.A02;
  const tasks = script.tasks ?? [];
  assert.equal(tasks.length, 4, 'A02 phải gộp A03–A06 cũ thành 4 nhiệm vụ');

  assert.deepEqual(
    tasks.map((task) => task.id),
    ['task1', 'task2', 'task3', 'task4'],
  );
  assert.deepEqual(
    tasks.map((task) => task.visual),
    ['overlap', 'competition', 'compare', 'divergence'],
  );

  // Nhiệm vụ 1: chồng lấp, dữ liệu Hình 26.6 gắn nhãn ASSUMED.
  assert.equal(tasks[0].dataStatus, 'ASSUMED');
  assert.deepEqual(tasks[0].chartIds, ['a02-overlap']);
  assert.match(tasks[0].questions.join(' '), /nguồn sống có giới hạn/);

  // Nhiệm vụ 2: ba câu hỏi gợi mở về cạnh tranh, có thao tác mô phỏng.
  assert.equal(tasks[1].questions.length, 3);
  assert.ok(tasks[1].chartIds.includes('a02-competition'));

  // Nhiệm vụ 3: hai tình huống đối chiếu, mỗi tình huống có câu hỏi riêng.
  const situations = tasks[2].situations ?? [];
  assert.deepEqual(
    situations.map((item) => item.id),
    ['A', 'B'],
    'Nhiệm vụ 3 phải có Tình huống A (loại trừ) và B (phân li)',
  );
  assert.match(situations[0].title, /loại trừ/);
  assert.match(situations[1].title, /phân li/i);
  assert.deepEqual(situations[0].chartIds, ['a02-exclusion']);
  assert.deepEqual(
    situations[1].chartIds,
    ['a02-before', 'a02-after'],
    'Tình huống B phải đặt cạnh nhau biểu đồ trước và sau khi phân li',
  );
  assert.equal(situations[1].questions.length, 2);
  assert.match(situations[1].description, /cùng thang đo/, 'phải nêu rõ cùng thang đo khi so sánh');

  // Nhiệm vụ 4: sơ đồ tĩnh, không có thanh trượt thời gian.
  assert.deepEqual(tasks[3].chartIds, []);
  assert.equal(tasks[3].questions.length, 2);
  assert.match(tasks[3].action, /sơ đồ tĩnh|không dùng thanh trượt/);
  assert.match(tasks[3].knowledge, /nhiều thế hệ/);
});

test('A02 phân biệt chồng lấp với cạnh tranh và loại trừ với phân li', () => {
  const tasks = learningScripts.A02.tasks ?? [];
  const overlapKnowledge = tasks[0].knowledge;
  const competitionKnowledge = tasks[1].knowledge;
  const consequenceKnowledge = tasks[2].knowledge;

  assert.match(overlapKnowledge, /chưa đủ|chỉ là dữ liệu mô tả/);
  assert.match(competitionKnowledge, /giới hạn/);
  assert.match(consequenceKnowledge, /loại trừ/);
  assert.match(consequenceKnowledge, /phân li/);
  assert.match(tasks[3].knowledge, /khác về bản chất|thay đổi hành vi/);
});

test('A03 tích hợp bọ rùa sáu đốm và hệ thống câu hỏi vận dụng', () => {
  const script = learningScripts.A03;
  const text = [script.mission, script.action, script.knowledge, script.apply].join(' ');
  assert.match(text, /Menochilus sexmaculatus/);
  assert.match(text, /bọ rùa sáu đốm/);
  assert.match(text, /Kết nối tri thức/);
  assert.ok(script.analyze.length >= 2, 'A03 cần câu hỏi vận dụng');
});

test('Module B, C và D công khai với nội dung đã hoàn thiện', () => {
  assert.deepEqual(
    modules.map((item) => item.id),
    ['A', 'B', 'C', 'D'],
  );
  for (const id of ['B', 'C', 'D']) {
    const module = modules.find((item) => item.id === id);
    assert.ok(module);
    assert.equal(module.status, 'available');
    assert.ok(module.units.length > 0);
    for (const unit of module.units) {
      assert.equal(unit.status, 'available', `${unit.id} phải có nội dung thật, không để trạng thái dự kiến`);
      assert.ok(learningScripts[unit.id], `${unit.id} phải có tiến trình 8 bước đi kèm`);
    }
  }
});
