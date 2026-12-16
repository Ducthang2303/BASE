/**
 * Tab Hỗ trợ DN: WebView /ho-tro-doanh-nghiep, màn "doanh nghiệp" trong 3 màn WebView theo kiến trúc
 * (người dùng chốt 15/12/2026). Trang web tự chuyển sang Hồ sơ doanh nghiệp; giao diện điện thoại do web làm
 * responsive theo Figma, app không làm lại bằng native.
 */
import { PortalWebView } from '@/shared/components/webview/PortalWebView'

export default function SupportTab() {
  return <PortalWebView path="/ho-tro-doanh-nghiep" rootTitle="Hỗ trợ doanh nghiệp" />
}
