/**
 * Phiên đăng nhập EcoVerse.
 *
 * Khi Supabase đã cấu hình, vai trò được đọc từ bảng profiles (RLS quyết định quyền thật).
 * Khi chưa cấu hình, ứng dụng chạy ở chế độ khách và cho phép chọn vai trò để trình diễn
 * giao diện — dữ liệu vẫn chỉ nằm trên thiết bị.
 */
import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import type { BackendKind, Role } from './dataStore';

const ROLE_KEY = 'ecoverse-role';

export interface SessionInfo {
  userId: string | null;
  email: string | null;
  role: Role;
  backend: BackendKind;
  loading: boolean;
  error: string | null;
}

function readLocalRole(): Role {
  try {
    const raw = window.localStorage.getItem(ROLE_KEY);
    if (raw === 'student' || raw === 'teacher' || raw === 'admin' || raw === 'guest') return raw;
  } catch {
    /* localStorage có thể bị chặn. */
  }
  return 'guest';
}

export function useSession() {
  const [session, setSession] = useState<SessionInfo>({
    userId: null,
    email: null,
    role: readLocalRole(),
    backend: isSupabaseConfigured && supabase ? 'supabase' : 'local',
    loading: Boolean(isSupabaseConfigured && supabase),
    error: null,
  });

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    let active = true;

    const applyUser = async (userId: string | null, email: string | null) => {
      if (!active) return;
      if (!userId) {
        setSession((prev) => ({
          ...prev,
          userId: null,
          email: null,
          role: 'guest',
          loading: false,
        }));
        return;
      }
      let role: Role = 'student';
      try {
        const { data } = await client.from('profiles').select('role').eq('id', userId).maybeSingle();
        if (data?.role === 'admin' || data?.role === 'teacher' || data?.role === 'student') {
          role = data.role;
        }
      } catch {
        /* Không đọc được profiles: giữ vai trò học sinh an toàn nhất. */
      }
      if (!active) return;
      setSession((prev) => ({ ...prev, userId, email, role, loading: false, error: null }));
    };

    void client.auth.getUser().then(({ data }) => {
      void applyUser(data.user?.id ?? null, data.user?.email ?? null);
    });

    const { data: subscription } = client.auth.onAuthStateChange((_event, next) => {
      void applyUser(next?.user?.id ?? null, next?.user?.email ?? null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const setLocalRole = useCallback((role: Role) => {
    try {
      window.localStorage.setItem(ROLE_KEY, role);
    } catch {
      /* Không lưu được vẫn cho đổi vai trò trong phiên hiện tại. */
    }
    setSession((prev) => ({ ...prev, role }));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Chưa cấu hình Supabase cho dự án này.' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setSession((prev) => ({ ...prev, error: error.message }));
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    if (!supabase) return { error: 'Chưa cấu hình Supabase cho dự án này.' };
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) setSession((prev) => ({ ...prev, error: error.message }));
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setSession((prev) => ({ ...prev, userId: null, email: null, role: 'guest' }));
  }, []);

  return { session, setLocalRole, signIn, signUp, signOut };
}
