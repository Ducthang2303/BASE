/** Tab Tin tức: WebView /tin-tuc (gồm cả sự kiện, mở từ trang tin tức). */
import { PortalWebView } from '@/shared/components/webview/PortalWebView'

export default function NewsTab() {
  return <PortalWebView path="/tin-tuc" rootTitle="Tin tức" />
}
