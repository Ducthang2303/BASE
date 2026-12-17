/**
 * WebView mở một trang của Cổng TTĐT tin tức (web Next.js) ở chế độ nhúng; dùng cho 3 tab
 * Trang chủ, Tin tức, Hỗ trợ DN. Phần còn lại của app là màn native.
 *
 * - Gắn class `in-app` trước khi trang tải: web ẩn header, tab đáy, footer của nó (app có của riêng).
 * - Nhận tin nhắn từ web (core/constants/app-bridge.ts), chỉ khi kèm đúng mã nonce của WebView này: `navigate` → mở màn native, `openExternal` → trình duyệt
 *   hệ thống, `route` → đặt tiêu đề thanh trên theo trang đang xem.
 * - Header chung (AppHeader): tiêu đề theo trang web gửi sang; nút ‹ lùi trong WebView. Vuốt cạnh (iOS), Back (Android).
 * - Lỗi mạng: màn báo lỗi có nút Thử lại; kéo xuống để tải lại.
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { WebView, type WebViewNavigation } from 'react-native-webview'

// Kiểu của react-native-webview 14 là `WebView<P = undefined>` với props `WebViewProps & P`; TypeScript 6
// coi `X & undefined` là never nên mọi prop báo lỗi. Truyền P = object để có lại WebViewProps.
type Web = WebView<object>
import { router, useFocusEffect } from 'expo-router'
import { AppHeader } from '@/layouts/header/AppHeader'
import Ionicons from '@expo/vector-icons/Ionicons'
import { WEB_URL } from '@/config/env'
import { colors } from '@/styles/theme'
import { APP_USER_AGENT, buildInjectBeforeLoad, createNonce, nativeHrefFor, parseMessage, safeExternalUrl } from '@/core/constants/app-bridge'

/** Origin của web; so khớp chính xác (startsWith dễ bị lừa: localhost:3000.evil.com). */
const WEB_ORIGIN = new URL(WEB_URL).origin

const isWebOrigin = (url: string) => {
  try {
    return new URL(url).origin === WEB_ORIGIN
  } catch {
    return false
  }
}

const openExternal = (url: string) => {
  const safe = safeExternalUrl(url)
  if (safe) void Linking.openURL(safe)
}

type Props = {
  /** Path trên web, vd "/tin-tuc". */
  path: string
  /** Tiêu đề khi đang ở trang gốc của tab (trang con thì lấy tiêu đề web gửi sang). */
  rootTitle: string
}

export function PortalWebView({ path, rootTitle }: Props) {
  const webView = useRef<Web>(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [title, setTitle] = useState(rootTitle)
  // Mã cố định suốt đời WebView (tiêm lại mỗi lần trang tải); iframe không có mã nên không điều khiển được app.
  const nonce = useMemo(createNonce, [])
  const injectBeforeLoad = useMemo(() => buildInjectBeforeLoad(nonce), [nonce])

  // Android: nút Back lùi trong WebView trước; hết lịch sử mới để hệ điều hành xử lý (thoát/đổi tab).
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!canGoBack) return false
        webView.current?.goBack()
        return true
      })
      return () => sub.remove()
    }, [canGoBack]),
  )

  const onMessage = (data: string, fromUrl: string) => {
    // Chỉ nghe trang của Cổng; trang lạ (nếu lọt vào WebView) không điều khiển được app.
    if (!isWebOrigin(fromUrl)) return
    // URL ở trên là của khung chính, không chứng minh được người gửi; mã nonce mới là kiểm tra chính.
    const msg = parseMessage(data, nonce)
    if (!msg) return
    if (msg.type === 'navigate') router.push(nativeHrefFor(msg.path) ?? '/dang-phat-trien')
    else if (msg.type === 'openExternal') openExternal(msg.url)
    else if (msg.type === 'route') setTitle(msg.title || rootTitle)
  }

  // Link tải lại cả trang (không qua Next) ra ngoài domain: mở trình duyệt hệ thống, không mở trong app.
  const onShouldStart = (request: WebViewNavigation & { isTopFrame?: boolean }) => {
    // iframe trong trang (video, bản đồ) để WebView tải bình thường; chỉ xét chuyển trang của khung chính.
    if (request.isTopFrame === false) return true
    if (isWebOrigin(request.url) || request.url === 'about:blank') return true
    openExternal(request.url)
    return false
  }

  return (
    <View style={styles.page}>
      {/* Header chung của app; ở trang con có nút ‹ lùi trang trong WebView, tiêu đề theo trang web gửi sang. */}
      <AppHeader title={canGoBack ? title : rootTitle} onBack={canGoBack ? () => webView.current?.goBack() : undefined} />
    <WebView<object>
      ref={webView}
      source={{ uri: `${WEB_URL}${path}` }}
      style={styles.web}
      injectedJavaScriptBeforeContentLoaded={injectBeforeLoad}
      // Chỉ khung chính có mã; iframe (video, bản đồ bên thứ ba) không được tiêm.
      injectedJavaScriptBeforeContentLoadedForMainFrameOnly
      applicationNameForUserAgent={APP_USER_AGENT}
      onMessage={(e) => onMessage(e.nativeEvent.data, e.nativeEvent.url)}
      onNavigationStateChange={(s) => setCanGoBack(s.canGoBack)}
      onShouldStartLoadWithRequest={onShouldStart}
      // '*': mọi điều hướng đều qua onShouldStart (so origin + lọc scheme). Nếu đặt danh sách hẹp,
      // địa chỉ ngoài danh sách bị thư viện tự mở bằng Linking.openURL, bỏ qua bộ lọc scheme của mình.
      originWhitelist={['*']}
      allowsBackForwardNavigationGestures
      pullToRefreshEnabled
      sharedCookiesEnabled
      startInLoadingState
      renderLoading={() => (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
      renderError={() => (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={40} color={colors.muted} />
          <Text style={styles.errorTitle}>Không kết nối được</Text>
          <Text style={styles.errorText}>Kiểm tra mạng của thiết bị rồi thử lại.</Text>
          <Pressable style={styles.retry} onPress={() => webView.current?.reload()}>
            <Text style={styles.retryText}>Thử lại</Text>
          </Pressable>
        </View>
      )}
    />
    </View>
  )
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1, backgroundColor: colors.background },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', padding: 24, gap: 8 },
  errorTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  errorText: { fontSize: 15, color: colors.muted, textAlign: 'center' },
  retry: { marginTop: 12, backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  retryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
})
