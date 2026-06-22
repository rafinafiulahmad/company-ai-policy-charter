export interface AuthUser {
  user_id: string;
  tenant_id: string;
  email: string;
  access_token: string;
}

export function saveAuth(data: AuthUser) {
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('user', JSON.stringify(data));
}

export function getUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function isLoggedIn(): boolean {
  return !!getUser();
}
