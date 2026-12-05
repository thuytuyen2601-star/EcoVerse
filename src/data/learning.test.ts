import test from 'node:test';
import assert from 'node:assert/strict';
import { learningScripts } from './learning.ts';
import { modules } from './modules.ts';

const UNITS = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07'];

test('Module A có đủ bảy bài và mỗi bài có tiến trình 8 bước', () => {
  const moduleA = modules.find((item) => item.id === 'A');
  assert.ok(moduleA);
  assert.deepEqual(
    moduleA.units.map((unit) => unit.id),
    UNITS,
  );

  for (const unitId of UNITS) {
    const script = learningScripts[unitId];
    assert.ok(script, `${unitId} cần có kịch bản học tập`);
    assert.equal(script.unitId, unitId);

    // Nhiệm vụ → Thao tác → Quan sát → Ghi nhận → Phân tích → Rút ra nhận xét
    // → Hình thành kiến thức → Vận dụng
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
    for (const question of [...script.observe, ...script.analyze]) {
      assert.ok(question.includes('?'), `${unitId}: câu hỏi dẫn dắt phải là câu hỏi`);
    }

    assert.equal(script.hints.length, 3, `${unitId} cần gợi ý theo ba mức độ`);
    assert.ok(script.minInteractions >= 3, `${unitId} phải yêu cầu thao tác trước khi ghi nhận`);
    assert.ok(script.textbook.trim().length > 0, `${unitId} cần nguồn sách giáo khoa`);
  }
});

test('Kịch bản A06 dùng đúng dữ liệu kiểm tra SGK và không kết luận tiến hoá', () => {
  const script = learningScripts.A06;
  const text = [script.mission, script.action, script.record, script.knowledge, ...script.analyze].join(' ');
  assert.match(text, /10|25|45/, 'kịch bản A06 phải nhắc tới dữ liệu kiểm tra');
  assert.doesNotMatch(
    script.knowledge,
    /đã tiến hoá xong|chứng minh tiến hoá/,
    'không được đồng nhất thay đổi cách dùng nguồn sống với tiến hoá',
  );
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
      assert.ok(
        learningScripts.some((script) => script.unitId === unit.id),
        `${unit.id} phải có tiến trình 8 bước đi kèm`,
      );
    }
  }
});
