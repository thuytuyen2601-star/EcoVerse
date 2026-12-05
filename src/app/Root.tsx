import { useMemo } from 'react';
import App, { readAttempts } from './App';
import SiteRouter from '../pages/SitePages';
import { useHashRoute } from './router';
import { LEARNING_PHASES } from '../types';

/**
 * Rễ ứng dụng: tuyến `#/lab` (mặc định) là phòng thí nghiệm ba vùng;
 * các tuyến còn lại là những trang hệ thống của EcoVerse.
 */
function buildCsv(attempts: ReturnType<typeof readAttempts>): string {
  const cell = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [
    ['Mô-đun', 'Mã bài', 'Thời gian', 'Bước', 'Câu trả lời'],
    ...attempts.flatMap((attempt) =>
      Object.entries(attempt.answers).map(([index, value]) => [
        attempt.moduleId,
        attempt.unitId,
        attempt.createdAt,
        LEARNING_PHASES.find((phase) => phase.id === index)?.label ?? index,
        value,
      ]),
    ),
  ];
  return '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\n');
}

export default function Root() {
  const route = useHashRoute();
  const attempts = useMemo(() => readAttempts(), [route.page, route.param]);

  if (route.page === 'lab') return <App initialUnit={route.param} />;

  const onExportCsv = () => {
    const url = URL.createObjectURL(
      new Blob([buildCsv(attempts)], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecoverse-ket-qua-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return <SiteRouter route={route} attempts={attempts} onExportCsv={onExportCsv} />;
}
