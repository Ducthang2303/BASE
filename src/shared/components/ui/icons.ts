'use client'

/**
 * Cổng re-export icon @ant-design/icons cho Server Component (giống antd.ts cho component antd).
 * Lý do: import thẳng '@ant-design/icons' trong Server Component làm build lỗi
 * "createContext is not a function" (gói tạo React context ở cấp module, không có 'use client').
 * Server Component cần icon nào thì thêm tên vào đây; Client Component import thẳng từ '@ant-design/icons' được.
 */

export {
  ApartmentOutlined,
  ArrowUpOutlined,
  AuditOutlined,
  BankOutlined,
  BarChartOutlined,
  BellOutlined,
  BookOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  CustomerServiceOutlined,
  DownOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  ExportOutlined,
  EyeOutlined,
  FacebookFilled,
  FileExcelOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FlagOutlined,
  FolderOutlined,
  GlobalOutlined,
  HeartOutlined,
  LeftOutlined,
  LineChartOutlined,
  LinkOutlined,
  MailOutlined,
  MessageOutlined,
  PhoneOutlined,
  PictureOutlined,
  PrinterOutlined,
  ProfileOutlined,
  QrcodeOutlined,
  QuestionCircleOutlined,
  ReadOutlined,
  RightOutlined,
  RiseOutlined,
  ScanOutlined,
  SearchOutlined,
  ShareAltOutlined,
  TeamOutlined,
  TrophyOutlined,
  UnorderedListOutlined,
  UserOutlined,
  YoutubeFilled,
} from '@ant-design/icons'
