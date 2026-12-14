'use client'

/**
 * Cổng re-export icon @ant-design/icons cho Server Component (giống antd.ts cho component antd).
 * Lý do: import thẳng '@ant-design/icons' trong Server Component làm build lỗi
 * "createContext is not a function" (gói tạo React context ở cấp module, không có 'use client').
 * Server Component cần icon nào thì thêm tên vào đây; Client Component import thẳng từ '@ant-design/icons' được.
 */

export {
  AuditOutlined,
  BellOutlined,
  BankOutlined,
  BarChartOutlined,
  BookOutlined,
  CalendarOutlined,
  CustomerServiceOutlined,
  DownOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  GlobalOutlined,
  LeftOutlined,
  LineChartOutlined,
  MailOutlined,
  MessageOutlined,
  ProfileOutlined,
  QuestionCircleOutlined,
  ReadOutlined,
  RightOutlined,
  SearchOutlined,
  TeamOutlined,
} from '@ant-design/icons'
