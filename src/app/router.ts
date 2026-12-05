import { useEffect, useState } from 'react';

export type PageId =
  | 'lab'
  | 'home'
  | 'about'
  | 'modules'
  | 'module'
  | 'tasks'
  | 'results'
  | 'account'
  | 'classes'
  | 'admin'
  | 'science'
  | 'versions'
  | 'backup'
  | 'share';

export interface Route {
  page: PageId;
  param?: string;
}

const PAGES: PageId[] = [
  'lab',
  'home',
  'about',
  'modules',
  'module',
  'tasks',
  'results',
  'account',
  'classes',
  'admin',
  'science',
  'versions',
  'backup',
  'share',
];

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!clean) return { page: 'lab' };
  const [head, ...rest] = clean.split('/');
  const page = PAGES.find((item) => item === head);
  if (!page) return { page: 'lab' };
  return { page, param: rest.join('/') || undefined };
}

export function href(page: PageId, param?: string): string {
  if (page === 'lab') return param ? `#/lab/${param}` : '#/lab';
  return param ? `#/${page}/${param}` : `#/${page}`;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    parseHash(typeof window === 'undefined' ? '' : window.location.hash),
  );

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

/** Bốn mục điều hướng chính hiển thị trên thanh trên cùng. */
export const PRIMARY_NAV: { page: PageId; label: string }[] = [
  { page: 'home', label: 'Trang chủ' },
  { page: 'lab', label: 'Phòng thí nghiệm' },
  { page: 'results', label: 'Kết quả học tập' },
  { page: 'account', label: 'Tài khoản' },
];

/** Trang quản lý nâng cao – chỉ nằm trong menu thả xuống, không bày ra thanh chính. */
export const ADVANCED_ITEMS: { page: PageId; label: string }[] = [
  { page: 'classes', label: 'Quản lý lớp học' },
  { page: 'science', label: 'Quản lý dữ liệu khoa học' },
  { page: 'versions', label: 'Lịch sử phiên bản' },
  { page: 'backup', label: 'Sao lưu & khôi phục' },
  { page: 'admin', label: 'Quản trị hệ thống' },
];

/** Trang phụ trợ, gom chung vào nhóm "Khác" của menu thả xuống. */
export const EXTRA_ITEMS: { page: PageId; label: string }[] = [
  { page: 'about', label: 'Giới thiệu EcoVerse' },
  { page: 'modules', label: 'Danh sách mô-đun' },
  { page: 'tasks', label: 'Nhiệm vụ học tập' },
  { page: 'share', label: 'Chia sẻ nội dung' },
];

/** Sơ đồ đầy đủ các trang, dùng cho chân trang và trang giới thiệu hệ thống. */
export const NAV_ITEMS: { page: PageId; label: string }[] = [
  ...PRIMARY_NAV,
  ...ADVANCED_ITEMS,
  ...EXTRA_ITEMS,
].filter((item, index, all) => all.findIndex((entry) => entry.page === item.page) === index);
