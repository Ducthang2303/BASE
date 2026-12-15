import Keycloak from 'keycloak-js';
import { useEffect, type ReactNode } from 'react';
import { config } from './config';

let keycloak: Keycloak;

/** Gọi một lần trước khi render. Đã có phiên SSO ở Keycloak thì tự đăng nhập, không chuyển trang. */
export async function initAuth(): Promise<void> {
  keycloak = new Keycloak(config.keycloak);
  keycloak.onTokenExpired = () => void keycloak.updateToken(30).catch(() => keycloak.login());
  await keycloak.init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
  });
}

export const auth = {
  get authenticated() {
    return keycloak.authenticated === true;
  },
  get userName(): string | undefined {
    return keycloak.tokenParsed?.preferred_username;
  },
  /** Realm role phẳng trong claim "roles" (mapper của client aed-web). */
  get roles(): string[] {
    return (keycloak.tokenParsed as { roles?: string[] } | undefined)?.roles ?? [];
  },
  hasRole(role: string) {
    return this.roles.includes(role);
  },
  /** Token còn hạn ít nhất 30 giây, hết thì làm mới. */
  async token(): Promise<string | undefined> {
    if (!keycloak.authenticated) return undefined;
    await keycloak.updateToken(30);
    return keycloak.token;
  },
  login: () => keycloak.login(),
  logout: () => keycloak.logout({ redirectUri: window.location.origin }),
};

/** Bọc trang cần đăng nhập (và vai trò nếu có). Chưa đăng nhập thì chuyển sang Keycloak. */
export function RequireAuth({ role, children }: { role?: string; children: ReactNode }) {
  useEffect(() => {
    if (!auth.authenticated) void auth.login();
  }, []);

  if (!auth.authenticated) return null;
  if (role && !auth.hasRole(role)) {
    return <p className="text-red-700">Tài khoản không có quyền truy cập trang này.</p>;
  }
  return children;
}
