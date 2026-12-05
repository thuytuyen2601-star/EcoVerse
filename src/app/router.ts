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
  if (page === 'lab') return param ? `#/lab/${param}` : '#/';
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

export const NAV_ITEMS: { page: PageId; label: string }[] = [
  { page: 'home', label: 'Trang chủ' },
  { page: 'about', label: 'Giới thiệu' },
  { page: 'modules', label: 'Mô-đun' },
  { page: 'tasks', label: 'Nhiệm vụ' },
  { page: 'results', label: 'Kết quả' },
  { page: 'account', label: 'Tài khoản' },
  { page: 'classes', label: 'Lớp học' },
  { page: 'admin', label: 'Quản trị' },
  { page: 'science', label: 'Dữ liệu khoa học' },
  { page: 'versions', label: 'Phiên bản' },
  { page: 'backup', label: 'Sao lưu' },
  { page: 'share', label: 'Chia sẻ' },
];
