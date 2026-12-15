/**
 * Dữ liệu trang chủ: tin nổi bật, tin mới, sự kiện doanh nghiệp. Dùng ở app/(marketing)/page.tsx.
 * Khi có API: thay phần thân getHomeData() bằng api.getList(...) (path khai báo trong API), giữ nguyên kiểu trả về
 * để trang chủ không phải sửa.
 */

export type HomeNews = {
  title: string
  summary: string
  href: string
  /** Ảnh đại diện; không có thì trang chủ hiện nền gradient giữ chỗ (như Figma). */
  image?: string
  date?: string
  location?: string
}

export type HomeEvent = {
  title: string
  href: string
  /** DD/MM/YYYY; trang chủ tách ra thứ/ngày/tháng cho ô lịch trên điện thoại. */
  date: string
  location: string
  /** Khung giờ, vd "08:00 – 17:00" (Figma mobile hiện dưới địa điểm). */
  time?: string
}

// ponytail: dữ liệu mẫu theo Figma, lưu cứng; thay bằng API khi backend có endpoint tin tức/sự kiện.
export async function getHomeData() {
  const featured: HomeNews = {
    title: 'Các chương trình hỗ trợ doanh nghiệp chuyển đổi số năm 2026',
    summary:
      'Bộ Kế hoạch và Đầu tư triển khai chương trình hỗ trợ doanh nghiệp nhỏ và vừa chuyển đổi số, tập trung vào đào tạo, tư vấn, hỗ trợ tài chính và kết nối giải pháp công nghệ phù hợp với từng lĩnh vực.',
    href: '/tin-tuc',
    image: '/images/news-featured.png',
    date: '18/01/2027',
    location: 'Hà Nội',
  }
  // Hai tin đầu lấy theo Figma mobile (có ảnh), tin cuối không ảnh để giữ mẫu ảnh giữ chỗ.
  const news: HomeNews[] = [
    {
      title: 'Tăng cường thanh tra việc chấp hành pháp luật và hoạt động của các hội quần chúng',
      summary: 'Tăng cường công tác thanh tra, kiểm tra việc chấp hành pháp luật của các hội quần chúng.',
      href: '/tin-tuc',
      image: '/images/news-2.png',
      date: '09/11/2026',
      location: 'Hà Nội',
    },
    {
      title: 'PV GAS tăng trưởng mạnh mẽ, tiếp tục khẳng định vai trò trụ cột ngành công nghiệp khí',
      summary: 'Kết quả kinh doanh tích cực, tiếp tục giữ vai trò dẫn dắt ngành công nghiệp khí.',
      href: '/tin-tuc',
      image: '/images/news-3.png',
      date: '06/11/2026',
      location: 'Hà Nội',
    },
    {
      title: 'Hội nghị kết nối doanh nghiệp và đối tác phát triển',
      summary: 'Tạo cơ hội hợp tác, mở rộng thị trường và thu hút nguồn lực cho DNNVV.',
      href: '/tin-tuc',
      date: '02/11/2026',
      location: 'Hà Nội',
    },
  ]
  // 5 sự kiện như ảnh thiết kế Trang chủ (cột phải máy tính; điện thoại cuộn ngang từng thẻ).
  const events: HomeEvent[] = [
    { title: 'Hội nghị kết nối doanh nghiệp và đối tác phát triển', date: '28/11/2026', time: '08:00 – 17:00' },
    { title: 'Diễn đàn hỗ trợ chuyển đổi số cho DNNVV', date: '05/12/2026', time: '08:30 – 16:30' },
    { title: 'Chương trình nâng cao năng lực tham gia chuỗi giá trị', date: '09/12/2026', time: '08:00 – 17:00' },
    { title: 'Triển lãm sản phẩm – giải pháp cho DNNVV 2026', date: '18/12/2026', time: '09:00 – 17:30' },
    { title: 'Hội thảo chính sách mới hỗ trợ DNNVV năm 2026', date: '22/12/2026', time: '08:30 – 11:30' },
  ].map((e) => ({ ...e, href: '/su-kien', location: 'Hà Nội' }))
  return { featured, news, events }
}
