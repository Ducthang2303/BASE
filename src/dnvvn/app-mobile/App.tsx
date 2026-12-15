import { useAuthRequest } from 'expo-auth-session';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, type ApiTarget } from './src/api';
import { authRequestConfig, completeLogin, discovery, logout, restoreSession } from './src/auth';

/** P3 không có backend/CSDL riêng: P1 qua gateway, P4 gọi thẳng. */
const SOURCES = [
  { key: 'congdn', target: 'p1' as ApiTarget, prefix: '/api/v1/congdn/kekhai', title: 'Cổng thông tin doanh nghiệp' },
  { key: 'conghtx', target: 'htx' as ApiTarget, prefix: '/api/v1/conghtx', title: 'Cổng thông tin quốc gia về hợp tác xã' },
];

export default function App() {
  const [request, response, promptAsync] = useAuthRequest(authRequestConfig, discovery);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [status, setStatus] = useState<Record<string, string>>({});

  // Chưa đăng nhập: gọi endpoint công khai. Đã đăng nhập: /me của từng phần mềm, phần mềm nào
  // chưa cấp quyền cho tài khoản thì backend trả 403 và dòng đó hiện thông báo lỗi.
  async function check(authenticated: boolean) {
    setLoggedIn(authenticated);
    await Promise.all(SOURCES.map(async ({ key, target, prefix }) => {
      let text: string;
      try {
        text = authenticated
          ? `Tài khoản ${(await api.get<{ userName: string }>(target, `${prefix}/me`)).userName}`
          : `Kết nối được (${(await api.get<{ service: string }>(target, `${prefix}/public/ping`)).service})`;
      } catch (error) {
        text = (error as Error).message;
      }
      setStatus((previous) => ({ ...previous, [key]: text }));
    }));
  }

  useEffect(() => {
    void restoreSession().then(check);
  }, []);

  // Keycloak chuyển về aedmobile://redirect kèm code → đổi lấy token.
  useEffect(() => {
    if (response?.type === 'success' && request?.codeVerifier) {
      void completeLogin(response.params.code, request.codeVerifier).then(() => check(true), () => check(false));
    }
  }, [response, request]);

  if (loggedIn === null) {
    return <ActivityIndicator style={styles.center} size="large" />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Hệ thống ứng dụng trên nền tảng di động</Text>
      {SOURCES.map(({ key, title }) => (
        <View key={key} style={styles.card}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text>{status[key] ?? 'Đang tải…'}</Text>
        </View>
      ))}
      {loggedIn ? (
        <Button title="Đăng xuất" onPress={() => void logout().then(() => check(false))} />
      ) : (
        <Button title="Đăng nhập" disabled={!request} onPress={() => void promptAsync()} />
      )}
      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1 },
  container: { padding: 16, paddingTop: 56, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  card: { padding: 12, borderRadius: 8, backgroundColor: '#f1f5f9', gap: 4 },
  cardTitle: { fontWeight: '600' },
});
