'use client'

/**
 * Cổng re-export component antd cho Server Component (file có 'use client').
 * Server Component KHÔNG import thẳng từ 'antd': thêm tên component vào đây rồi import từ file này.
 * Chỉ dùng component cấp cao (Card, không phải Card.Meta) từ Server Component.
 */

// Progress, QRCode: trang sự kiện (thanh số chỗ đã đăng ký, mã QR vé tham dự).
// Phần sau 'Tag' do e-form (features/bieu-mau) cần: Client Component cũng đi qua cổng này
// để cả app chỉ có một nơi import antd.
export {
  Alert,
  App,
  Button,
  Card,
  Checkbox,
  ConfigProvider,
  DatePicker,
  Descriptions,
  Drawer,
  Dropdown,
  Empty,
  Flex,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Progress,
  QRCode,
  Radio,
  Result,
  Segmented,
  Select,
  Space,
  Spin,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  Upload,
} from 'antd'
// antdTheme: đọc token màu của theme hiện tại (theme.useToken), tránh trùng tên với styles/theme.
export { theme as antdTheme } from 'antd'
export type { FormInstance, FormItemProps, TableColumnsType, UploadFile } from 'antd'
