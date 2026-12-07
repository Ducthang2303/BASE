import type { TinTuc } from '@/interfaces/tin-tuc.interface';

// Dữ liệu mẫu — xoá khi có API thật
export const DS_TIN_TUC_MAU: TinTuc[] = [
  {
    id: 1,
    slug: 'ra-mat-cong-thong-tin-dien-tu',
    tieuDe: 'Ra mắt cổng thông tin điện tử',
    moTa: 'Cổng thông tin điện tử chính thức đi vào hoạt động, cung cấp tin tức và dịch vụ trực tuyến cho người dân.',
    noiDung: [
      'Cổng thông tin điện tử chính thức đi vào hoạt động từ hôm nay với giao diện mới, tốc độ tải trang nhanh và thân thiện với thiết bị di động.',
      'Người dân có thể tra cứu thông tin, theo dõi tin tức và sử dụng các dịch vụ trực tuyến mọi lúc, mọi nơi.',
    ],
    anhDaiDien: '/og-default.jpg',
    ngayDang: '2026-11-20T08:00:00+07:00',
    ngayCapNhat: '2026-11-21T09:30:00+07:00',
    tacGia: 'Ban biên tập',
  },
  {
    id: 2,
    slug: 'huong-dan-tra-cuu-thong-tin-truc-tuyen',
    tieuDe: 'Hướng dẫn tra cứu thông tin trực tuyến',
    moTa: 'Các bước tra cứu thông tin trực tuyến nhanh chóng, chính xác trên cổng thông tin.',
    noiDung: [
      'Bước 1: Truy cập cổng thông tin và chọn mục tra cứu.',
      'Bước 2: Nhập thông tin cần tìm và bấm nút tìm kiếm để xem kết quả.',
    ],
    anhDaiDien: '/og-default.jpg',
    ngayDang: '2026-11-25T10:00:00+07:00',
    ngayCapNhat: '2026-11-25T10:00:00+07:00',
    tacGia: 'Ban biên tập',
  },
  {
    id: 3,
    slug: 'thong-bao-lich-bao-tri-he-thong',
    tieuDe: 'Thông báo lịch bảo trì hệ thống định kỳ',
    moTa: 'Hệ thống sẽ tạm dừng để bảo trì định kỳ vào cuối tuần, mong người dùng thông cảm.',
    noiDung: [
      'Để nâng cao chất lượng dịch vụ, hệ thống sẽ được bảo trì định kỳ vào 22h00 thứ Bảy hằng tuần.',
      'Trong thời gian bảo trì, một số chức năng có thể tạm thời gián đoạn.',
    ],
    anhDaiDien: '/og-default.jpg',
    ngayDang: '2026-12-01T14:00:00+07:00',
    ngayCapNhat: '2026-12-02T08:15:00+07:00',
    tacGia: 'Ban quản trị',
  },
];
