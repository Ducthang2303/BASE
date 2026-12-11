import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { config } from './config';

// Đóng trình duyệt đăng nhập khi Keycloak chuyển về app.
WebBrowser.maybeCompleteAuthSession();

const oidc = `${config.keycloakUrl}/realms/${config.realm}/protocol/openid-connect`;

/** Endpoint OIDC của Keycloak, ghi sẵn thay vì tải .well-known mỗi lần mở app. */
export const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: `${oidc}/auth`,
  tokenEndpoint: `${oidc}/token`,
  revocationEndpoint: `${oidc}/revoke`,
};

/** aedmobile://redirect — phải nằm trong redirectUris của client aed-mobile (deploy/keycloak). */
const redirectUri = AuthSession.makeRedirectUri({ scheme: 'aedmobile', path: 'redirect' });

/** Đăng nhập Authorization Code + PKCE S256 (mặc định của expo-auth-session). VNeID là IdP gắn vào Keycloak. */
export const authRequestConfig: AuthSession.AuthRequestConfig = {
  clientId: config.clientId,
  redirectUri,
  scopes: ['openid'],
};

// YCKT 1.3.2: trên máy chỉ lưu thông tin phiên, mã hóa trong kho an toàn của hệ điều hành
// (Keychain / Keystore). Chỉ refresh token vào SecureStore; access token để trong bộ nhớ.
const REFRESH_KEY = 'aed.refresh-token';
let session: AuthSession.TokenResponse | null = null;
let refreshing: Promise<void> | null = null;

async function save(tokens: AuthSession.TokenResponse) {
  session = tokens;
  if (tokens.refreshToken) await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
}

async function refresh(refreshToken: string) {
  await save(await AuthSession.refreshAsync({ clientId: config.clientId, refreshToken }, discovery));
}

/** Đổi code lấy token sau khi người dùng đăng nhập ở Keycloak. */
export async function completeLogin(code: string, codeVerifier: string) {
  await save(await AuthSession.exchangeCodeAsync(
    { clientId: config.clientId, code, redirectUri, extraParams: { code_verifier: codeVerifier } },
    discovery,
  ));
}

/** Mở app: còn refresh token hợp lệ thì vào thẳng, không bắt đăng nhập lại. */
export async function restoreSession(): Promise<boolean> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
  if (!refreshToken) return false;
  try {
    await refresh(refreshToken);
    return true;
  } catch (error) {
    // Token hết hạn/bị thu hồi thì bỏ; mất mạng thì giữ lại để lần sau thử tiếp.
    if (error instanceof AuthSession.TokenError) await SecureStore.deleteItemAsync(REFRESH_KEY);
    return false;
  }
}

/** Access token còn hạn ít nhất 30 giây; gần hết thì làm mới (các request song song dùng chung một lần). */
export async function accessToken(): Promise<string | undefined> {
  if (!session) return undefined;
  if (!AuthSession.TokenResponse.isTokenFresh(session, -30) && session.refreshToken) {
    refreshing ??= refresh(session.refreshToken).finally(() => (refreshing = null));
    await refreshing;
  }
  return session?.accessToken;
}

/** Xóa phiên trên máy và thu hồi refresh token ở Keycloak. */
export async function logout() {
  const refreshToken = session?.refreshToken ?? (await SecureStore.getItemAsync(REFRESH_KEY));
  session = null;
  await SecureStore.deleteItemAsync(REFRESH_KEY);
  if (refreshToken) {
    await AuthSession.revokeAsync(
      { clientId: config.clientId, token: refreshToken, tokenTypeHint: AuthSession.TokenTypeHint.RefreshToken },
      discovery,
    ).catch(() => undefined);
  }
}
