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
  date: string
  location: string
}

// ponytail: dữ liệu mẫu theo Figma, lưu cứng; thay bằng API khi backend có endpoint tin tức/sự kiện.
export async function getHomeData() {
  const featured: HomeNews = {
    title: 'Các chương trình hỗ trợ doanh nghiệp chuyển đổi số năm 2026',
    summary:
      'Bộ Kế hoạch và Đầu tư triển khai chương trình hỗ trợ doanh nghiệp nhỏ và vừa chuyển đổi số, tập trung vào đào tạo, tư vấn, hỗ trợ tài chính và kết nối giải pháp công nghệ phù hợp với từng lĩnh vực.',
    href: '/blog',
    image: '/images/news-featured.png',
    date: '18/01/2027',
    location: 'Hà Nội',
  }
  // Hai tin đầu lấy theo Figma mobile (có ảnh), tin cuối không ảnh để giữ mẫu ảnh giữ chỗ.
  const news: HomeNews[] = [
    {
      title: 'Tăng cường thanh tra việc chấp hành pháp luật và hoạt động của các hội quần chúng',
      summary: 'Tăng cường công tác thanh tra, kiểm tra việc chấp hành pháp luật của các hội quần chúng.',
      href: '/blog',
      image: '/images/news-2.png',
      date: '09/11/2026',
      location: 'Hà Nội',
    },
    {
      title: 'PV GAS tăng trưởng mạnh mẽ, tiếp tục khẳng định vai trò trụ cột ngành công nghiệp khí',
      summary: 'Kết quả kinh doanh tích cực, tiếp tục giữ vai trò dẫn dắt ngành công nghiệp khí.',
      href: '/blog',
      image: '/images/news-3.png',
      date: '06/11/2026',
      location: 'Hà Nội',
    },
    {
      title: 'Hội nghị kết nối doanh nghiệp và đối tác phát triển',
      summary: 'Tạo cơ hội hợp tác, mở rộng thị trường và thu hút nguồn lực cho DNNVV.',
      href: '/blog',
      date: '02/11/2026',
      location: 'Hà Nội',
    },
  ]
  const events: HomeEvent[] = [
    { title: 'Hội nghị kết nối doanh nghiệp và đối tác phát triển', href: '/su-kien', date: '18/01/2027', location: 'Hà Nội' },
    { title: 'Diễn đàn hỗ trợ chuyển đổi số cho DNNVV', href: '/su-kien', date: '18/12/2026', location: 'Hà Nội' },
    { title: 'Chương trình nâng cao năng lực tham gia Chuỗi giá trị', href: '/su-kien', date: '12/11/2026', location: 'Hà Nội' },
  ]
  return { featured, news, events }
}
