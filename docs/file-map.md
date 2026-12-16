# Bản đồ file

Đọc file này TRƯỚC KHI sửa hay thêm code (quy tắc trong `CLAUDE.md`), để biết thứ cần dùng đã có ở đâu;
dùng lại, không viết trùng. Mỗi file trong `src/` có comment đầu file giải thích chi tiết hơn.

Thêm, xoá hay đổi vai trò một file thì cập nhật bảng này cùng lúc.

## Route và khung app
| File | Dùng để làm gì |
|---|---|
| `src/app/layout.tsx` | Root layout: metadataBase, font, AntdRegistry + AntdProvider, Header/Footer, GlobalLoader, JSON-LD Organization/WebSite |
| `src/app/(marketing)/page.tsx` | Trang chủ `/` (mẫu trang tĩnh chuẩn SEO) |
| `src/app/(marketing)/gioi-thieu/page.tsx` | `/gioi-thieu`: Giới thiệu Cổng (PageHero + 2 cột, Figma 509:707) |
| `src/app/(marketing)/gioi-thieu/gioi-thieu-cuc/page.tsx` | `/gioi-thieu/gioi-thieu-cuc`: Giới thiệu Cục (chức năng nhiệm vụ, tệp đính kèm; Figma 766:7432) |
| `src/app/(marketing)/su-kien/page.tsx` | `/su-kien`: Sự kiện doanh nghiệp, trang chung (lọc, tab trạng thái, 3 khối thẻ; `?trang-thai=` mở tab; Figma 580:3100) |
| `src/app/(marketing)/su-kien/danh-sach/page.tsx` | `/su-kien/danh-sach`: sự kiện cho Người dùng DNNVV (bộ lọc bên, đăng ký trên thẻ, in/xuất; Figma 767:3246) |
| `src/app/(marketing)/su-kien/cua-toi/page.tsx` | `/su-kien/cua-toi`: Sự kiện của tôi (đã đăng ký, vé QR, check-in; noIndex; Figma 767:4154) |
| `src/app/(marketing)/su-kien/[slug]/page.tsx` | `/su-kien/[slug]`: chi tiết sự kiện (JSON-LD Event, đăng ký, lịch, sự kiện liên quan; Figma 767:3627) |
| `src/app/(marketing)/su-kien/tong-hop/[slug]/page.tsx` | `/su-kien/tong-hop/[slug]`: bài tổng hợp kết quả sự kiện (số liệu, nội dung, hình ảnh, tài liệu, chia sẻ/in; Figma 797:5240) |
| `src/app/(marketing)/tin-tuc/page.tsx` | `/tin-tuc`: Tin tức cho Bạn đọc, danh sách (lọc, chip chuyên mục, Tin nổi bật, Tin tức mới nhất, cột phải); `?q=`, `?chuyen-muc=` mở sẵn bộ lọc |
| `src/app/(marketing)/tin-tuc/[slug]/page.tsx` | Chi tiết tin: chia sẻ/in, mục lục (điện thoại), tài liệu, từ khoá, tin liên quan, cột phải; JSON-LD Article |
| `next.config.ts` (`redirects`) | Chuyển hướng 308 URL cũ sang tên tiếng Việt: `/blog` → `/tin-tuc`, `/about` → `/gioi-thieu`, `/e-form` → `/bieu-mau` (`edit` → `sua`, `submissions` → `bai-nop`) |
| `src/app/not-found.tsx` | Trang 404 (noIndex) |
| `src/app/(marketing)/bieu-mau/page.tsx` | `/bieu-mau`, danh sách form (noIndex, không vào sitemap vì dữ liệu nằm ở trình duyệt) |
| `src/app/(marketing)/bieu-mau/[id]/page.tsx` | `/bieu-mau/[id]`, điền form |
| `src/app/(marketing)/bieu-mau/[id]/sua/page.tsx` | `/bieu-mau/[id]/sua`, builder (chỉ Quản trị) |
| `src/app/(marketing)/bieu-mau/[id]/bai-nop/page.tsx` | `/bieu-mau/[id]/bai-nop`, bài nộp (chỉ Quản trị) |
| `src/app/(marketing)/quan-ly-su-kien/page.tsx` | `/quan-ly-su-kien`, quản lý sự kiện của Biên tập viên (noIndex, không vào sitemap); vào từ dropdown "Tin tức" |
| `src/app/(marketing)/quan-ly-su-kien/them-moi/page.tsx`, `[id]/sua/page.tsx` | Thêm mới / cập nhật sự kiện (dùng chung `EventForm`) |
| `src/app/(marketing)/quan-ly-su-kien/[id]/page.tsx` | Chi tiết sự kiện; `?tab=attendees\|summary` mở thẳng tab |
| `src/app/(marketing)/quan-ly-su-kien/[id]/tong-hop/page.tsx` | Soạn bài tổng hợp (chỉ sự kiện đã diễn ra) |
| `src/app/(marketing)/quan-ly-su-kien/doanh-nghiep/page.tsx`, `don-vi/`, `hinh-thuc/`, `the/` | Menu con Quản lý sự kiện: doanh nghiệp tham dự, đơn vị tổ chức, hình thức tổ chức, thẻ sự kiện (noIndex) |
| `src/app/(marketing)/phe-duyet-su-kien/page.tsx` | `/phe-duyet-su-kien`, hàng chờ của Kiểm duyệt nội dung (noIndex); `?tab=summaries` mở tab bài tổng hợp; vào từ dropdown "Tin tức" |
| `src/app/(marketing)/phe-duyet-su-kien/[id]/page.tsx`, `[id]/tong-hop/page.tsx` | Xem xét sự kiện chờ phê duyệt / bài tổng hợp chờ duyệt (khác trạng thái chờ thì 404) |
| `src/app/(marketing)/thu-tuc-hanh-chinh/page.tsx` | `/thu-tuc-hanh-chinh`, danh sách thủ tục, tìm kiếm `?q=` |
| `src/app/(marketing)/thu-tuc-hanh-chinh/[slug]/page.tsx` | Chi tiết thủ tục |
| `src/app/(marketing)/thu-tuc-hanh-chinh/[slug]/nop-ho-so/page.tsx` | Nộp hồ sơ bước 1; bước 2–4 ở `thanh-phan-ho-so/`, `kiem-tra-ho-so/`, `ket-qua/` (noIndex) |
| `src/app/(marketing)/ho-so-cua-toi/page.tsx` | `/ho-so-cua-toi`, tra cứu hồ sơ (dữ liệu mẫu, noIndex) |
| `src/app/(marketing)/van-ban-phap-luat/page.tsx` | `/van-ban-phap-luat`: danh sách Văn bản pháp luật (lọc, sắp xếp, kết xuất, in; menu Hỗ trợ DN sáng qua `also`) |
| `src/app/(marketing)/van-ban-phap-luat/[slug]/page.tsx` | Chi tiết văn bản pháp luật: Thông tin chung, Nội dung chi tiết, Tệp đính kèm |
| `src/app/(marketing)/ho-tro-doanh-nghiep/ho-so-doanh-nghiep/page.tsx` | `/ho-tro-doanh-nghiep/ho-so-doanh-nghiep`: tra cứu Hồ sơ DNNVV cho Bạn đọc |
| `src/app/(marketing)/ho-tro-doanh-nghiep/ket-noi-doi-tac/page.tsx` | `/ho-tro-doanh-nghiep/ket-noi-doi-tac`: Kết nối nhà cung cấp, đối tác |
| `src/app/(marketing)/ho-tro-doanh-nghiep/chuong-trinh-ho-tro/page.tsx` | `/ho-tro-doanh-nghiep/chuong-trinh-ho-tro`: Chương trình hỗ trợ DNNVV (Trung ương / Địa phương) |
| `src/app/(marketing)/ho-so-cua-toi/[code]/bo-sung-tai-lieu/page.tsx` | Bổ sung tài liệu cho hồ sơ "Cần bổ sung" (dữ liệu mẫu, noIndex) |
| `src/app/(marketing)/ho-tro-doanh-nghiep/page.tsx` | Chuyển sang Hồ sơ doanh nghiệp (chưa có trang tổng) |
| `src/app/(marketing)/phan-anh-kien-nghi/page.tsx` | `/phan-anh-kien-nghi`, gửi phản ánh, kiến nghị (dữ liệu mẫu) |
| `src/app/(marketing)/tiep-nhan-phan-anh/page.tsx`, `[code]/page.tsx` | Quản trị hệ thống: tiếp nhận và xử lý phản ánh (dữ liệu mẫu, noIndex) |
| `src/app/(marketing)/ho-tro-doanh-nghiep/thong-tin-thi-truong/page.tsx` | Thông tin thị trường, ngành hàng (dữ liệu mẫu) |
| `src/app/(marketing)/ho-tro-doanh-nghiep/thong-tin-thi-truong/bao-cao-nganh/page.tsx`, `bao-cao-thi-truong/page.tsx` | Danh sách Báo cáo ngành / Báo cáo thị trường: tìm nhanh / tìm nâng cao, kết quả lưới (dữ liệu mẫu; `?linh-vuc=`, `?tab=nang-cao`) |
| `src/app/(marketing)/ho-tro-doanh-nghiep/thong-tin-thi-truong/bao-cao-nganh/[slug]/page.tsx`, `bao-cao-thi-truong/[slug]/page.tsx` | Chi tiết một báo cáo ngành / thị trường (dùng lại `PublicationDetail`; slug lạ thì 404) |
| `src/app/(marketing)/ho-tro-doanh-nghiep/thong-tin-thi-truong/nha-cung-cap/[slug]/page.tsx` | Chi tiết nhà cung cấp thị trường (thông tin liên hệ, giới thiệu, ấn phẩm; dữ liệu mẫu, slug lạ thì 404) |
| `src/app/(marketing)/ho-tro-doanh-nghiep/thong-tin-thi-truong/nha-cung-cap/[slug]/an-pham/[pub]/page.tsx` | Chi tiết ấn phẩm của nhà cung cấp (tải về, mô tả, cùng nhà cung cấp / lĩnh vực; dữ liệu mẫu, slug lạ thì 404) |
| `src/app/sitemap.ts` | `/sitemap.xml`, thêm route tĩnh vào `staticRoutes` |
| `src/app/robots.ts` | `/robots.txt` |
| `src/proxy.ts` | Proxy Next 16 (middleware cũ): gọi `authGuard` cho route trong `config.matcher` |
| `src/layouts/header/Header.tsx` | Header: logo APED + tên cơ quan, liên kết nhanh, nút Đăng nhập; gắn Nav + MobileTabBar |
| `src/layouts/header/Nav.tsx` | Menu chính dải xanh từ `siteConfig.nav` (tô mục đang xem, danh mục thả xuống); `NavMenuList`, `isActivePath` dùng chung |
| `src/layouts/header/MobileTabBar.tsx` | Tab đáy trên điện thoại (≤ 860px) + bottom sheet Hỗ trợ DN / Thêm; `also` cho tab sáng ở trang con (Tin tức ⊃ /su-kien, /quan-ly-su-kien) |
| `src/layouts/header/MobileMenuButton.tsx` | Nút ☰ header điện thoại: phát sự kiện `OPEN_MOBILE_MENU`, MobileTabBar mở sheet "Thêm" |
| `src/layouts/header/HeaderAccount.tsx` | Ô tài khoản header khi đã đăng nhập (avatar, tên) + menu Danh sách sự kiện / Sự kiện của tôi |
| `src/layouts/footer/Footer.tsx` | Footer gradient 4 cột từ `siteConfig.footer` |

## Cấu hình
| File | Dùng để làm gì |
|---|---|
| `src/config/env.ts` | Nơi DUY NHẤT đọc `process.env` (`siteUrl`, `apiBaseUrl`) |
| `src/styles/theme.ts` | Theme antd (màu chủ đạo, bo góc, font) |
| `src/styles/globals.css` | CSS toàn cục: biến màu `--brand-*`, khung header/menu/footer, class component App*, SectionCard, trang chủ |
| `src/shared/providers/AntdProvider.tsx` | ConfigProvider (theme, locale vi), dayjs locale vi, `<App>` cho `App.useApp()`; cảm ứng: chữ ô nhập 16px |
| `mobile/` | App React Native (Expo, project riêng: package.json, tsconfig, CLAUDE.md riêng); 3 màn (Trang chủ, Tin tức, Doanh nghiệp) là WebView mở web này, còn lại native. Xem `mobile/CLAUDE.md`, docs/mobile-app.md |
| `src/shared/providers/AppBridge.tsx` | Chỉ chạy trong WebView của app: chặn link sang màn native / ra ngoài, báo app khi đổi trang |

## core: logic không có giao diện
| File | Dùng để làm gì |
|---|---|
| `src/core/constants/api-endpoints.ts` | `API`: MỌI path API, nhóm theo service backend |
| `src/core/constants/site.ts` | `siteConfig`: tên, mô tả, domain, ảnh OG, cơ quan, menu (có menu con; Tin tức chứa các mục Sự kiện), liên kết nhanh, footer |
| `src/core/guard/auth-guard.ts` | Chặn route chưa đăng nhập → `/login?returnUrl=`; đã đăng nhập vào `/login` → `/` |
| `src/core/services/http-client.ts` | `request()`: fetch + chuỗi interceptor, ném `HttpError` khi status ngoài 2xx |
| `src/core/services/api.ts` | `api.getList / getDetail / saveOrUpdate / delete`: gọi API từ màn hình |
| `src/core/services/auth.ts` | `authService`: token (cookie), user (localStorage), `logout()` |
| `src/core/services/loader.ts` | `loaderService`: state "đang tải" dùng chung (mẫu cho state chung khác) |
| `src/core/services/posts.ts` | Dữ liệu blog mẫu của base (không còn trang dùng; kiểu `Post` vẫn dùng cho `articleSchema`) |
| `src/core/services/news.ts` | Tin tức (dữ liệu mẫu theo ảnh + tin sinh đủ số chuyên mục): `getNewsList`, `getNewsDetail`, `getRelatedNews`, `getNewsHighlights` (ghim nổi bật, xem nhiều, cột phải, số theo chuyên mục), `NEWS_PATH`, `timeAgo` |
| `src/core/services/events.ts` | Quản lý / phê duyệt sự kiện (/quan-ly-su-kien, /phe-duyet-su-kien): `getEvents()`, `getEvent(id)` (dữ liệu mẫu), `isEventReview` / `isSummaryReview` (hàng chờ duyệt) + nhãn/tông trạng thái sự kiện, bài tổng hợp, hình thức, danh mục chọn |
| `src/core/services/event-catalog.ts` | Dữ liệu mẫu menu con sự kiện: `getCompanies`, `getOrganizers`, `getFormats`, `getTags`, `TAG_COLORS`, `ORGANIZER_TYPES` |
| `src/core/services/enterprises.ts`, `core/types/enterprise.ts` | `getEnterprises()` + kiểu `Enterprise` (dữ liệu mẫu) |
| `src/core/services/feedback.ts`, `core/types/feedback.ts` | Dữ liệu mẫu phản ánh, kiến nghị: thống kê, quy trình, link hỗ trợ |
| `src/core/services/feedback-admin.ts` | Phản ánh mẫu phía quản trị, nhãn trạng thái, số thống kê |
| `src/core/services/market-info.ts`, `core/types/market-info.ts` | Dữ liệu mẫu trang thị trường: báo cáo, nhà cung cấp (kèm `getSupplier(slug)` chi tiết + ấn phẩm, `getPublication(slug, pub)`), ngành, thị trường; `getReportList(kind)` / `getReport(kind, slug)` (20 báo cáo ngành, 20 báo cáo thị trường, 16 lĩnh vực), `REPORT_CONFIG`; `MARKET_INFO_PATH`, `INDUSTRY_REPORTS_PATH`, `MARKET_REPORTS_PATH`, `reportPath`, `supplierPath`, `publicationPath` |
| `src/core/services/procedures.ts` | Thủ tục hành chính: danh sách, chi tiết, thành phần hồ sơ, kết quả gửi (dữ liệu mẫu) |
| `src/core/services/dossiers.ts` | `getDossiers()` + nội dung chi tiết hồ sơ (dữ liệu mẫu) |
| `src/core/services/home.ts` | `getHomeData()`: tin nổi bật, tin mới, sự kiện cho trang chủ (dữ liệu mẫu) |
| `src/core/services/about.ts` | `getPortalAbout()`, `getAgencyAbout()`: nội dung 2 trang Giới thiệu (dữ liệu mẫu theo Figma) |
| `src/core/services/public-events.ts` | Sự kiện công khai /su-kien (dữ liệu mẫu theo Figma): `getEvents`, `getEventDetail`, `getRelatedEvents`, nhãn trạng thái/hình thức, `formatEventTime`, `canRegister`, `dateKey` |
| `src/core/services/event-reports.ts` | `getReport`, `getReports`: bài tổng hợp sự kiện (dữ liệu mẫu); sự kiện trỏ tới bài qua `reportSlug` |
| `src/core/services/event-registrations.ts` | Đăng ký tham dự của doanh nghiệp (localStorage + 3 đăng ký mẫu): `registerEvent`, `getRegistrations`, `CURRENT_COMPANY` |
| `src/core/services/current-user.ts` | Tài khoản DN giả lập (`DEMO_DN_LOGIN`, `CURRENT_DN_USER`) tới khi có đăng nhập; tắt cờ để về nút Đăng nhập; `DEMO_NOTIFICATION_COUNT` cho badge chuông |
| `src/core/services/legal-docs.ts` | Văn bản pháp luật (dữ liệu mẫu): `getLegalDocs`, `getLegalDoc(slug)`, nhãn loại/lĩnh vực/cơ quan, `toIsoDate` |
| `src/core/services/partner-connect.ts` | Kết nối đối tác (dữ liệu mẫu): `getPartnerConnect()` trả thống kê + 3 khối danh sách |
| `src/core/services/support-programs.ts` | Chương trình hỗ trợ DNNVV (dữ liệu mẫu): `getSupportPrograms()` trả 2 cột Trung ương / Địa phương |
| `src/core/utils/helpers/calendar.ts` | Tạo/tải tệp lịch `.ics` ("Thêm vào lịch"), `downloadText` (tải .csv...) |
| `src/core/interceptors/auth.ts` | Gắn `Bearer token`; 401 → `logout()` |
| `src/core/interceptors/loader.ts` | Bật/tắt overlay loading theo request (`skipLoader: true` để tắt) |
| `src/core/interceptors/response-normalize.ts` | Điền `message` cho `BaseResponse` khi backend để trống |
| `src/core/types/api.ts` | `BaseResponse<T>`, `PagingDto<T>`, `PagingModel` |
| `src/core/types/post.ts` | Kiểu `Post` |
| `src/core/types/event.ts` | Kiểu sự kiện: `EventItem`, `EventStatus`, `SummaryStatus`, `EventAttendee`, `EventSummaryPost`, `EventReviewRequest`, danh mục (`EventOrganizer`, `EventFormatItem`, `EventTag`), `EventCompany` |
| `src/core/types/procedure.ts` | Kiểu thủ tục: `Procedure`, `ProcedureDetail`, `AttachmentGroup`, `SubmissionResult` |
| `src/core/types/dossier.ts` | Kiểu hồ sơ: `Dossier`, `DossierStatus`, `DossierDetail` |
| `src/core/types/e-form.ts` | Kiểu e-form: `FormSchema`, `FormStep`, `FormField`, `Condition`, `Submission`, `Role` |
| `src/core/services/e-form.ts` | Lưu trữ e-form (form + bài nộp), hiện localStorage; chuyển server chỉ viết lại file này |
| `src/core/utils/helpers/e-form-conditions.ts` | Điều kiện hiển thị: trường đang hiện, bỏ giá trị trường ẩn, phép so sánh theo loại trường |
| `src/core/utils/helpers/e-form-factory.ts` | Tạo trường/bước/form rỗng/form mẫu, `fieldTypeLabels` |
| `src/core/utils/helpers/e-form-permissions.ts` | Bảng quyền e-form theo vai trò, `can(role, action)` |
| `src/core/utils/constants/validation.ts` | `REQUIRE_VALIDATION`: công tắc kiểm tra bắt buộc / xác nhận của các biểu mẫu (đang bật) |
| `src/core/utils/constants/auth.ts` | `TOKEN_KEY`, `USER_KEY`, `REMEMBER_USERNAME_KEY`, `LOGIN_PATH` |
| `src/core/utils/helpers/jwt.ts` | `decodeJwt`, `isTokenExpired` |
| `src/core/utils/helpers/seo-metadata.ts` | `buildMetadata`, `absoluteUrl` |
| `src/core/utils/helpers/seo-schema.ts` | Builder JSON-LD: Organization, WebSite, BreadcrumbList, Article, Event |
| `src/core/utils/helpers/slugify.ts` | `normalizeText` (bỏ dấu, tìm không dấu), `slugify` (tạo URL) |
| `src/core/utils/helpers/platform.ts` | `isInApp()`, `postToApp()`: nơi DUY NHẤT phân biệt app/web, gửi tin nhắn cho app (chỉ đúng phía client) |
| `src/core/constants/app-bridge.ts` | Hợp đồng web ↔ app React Native: class `in-app`, `NATIVE_ROUTES`, kiểu tin nhắn (bản chép: `mobile/src/core/constants/app-bridge.ts`) |

## shared: component dùng chung
| File | Dùng để làm gì |
|---|---|
| `src/shared/components/ui/antd.ts` | Re-export antd cho Server Component (`Button`, `Card`, `Tag`) |
| `src/shared/components/ui/SvgIcon.tsx` | Icon nét 2px lấy từ Figma (`public/icons/*.svg`), tô theo `currentColor` bằng CSS mask; dùng thay icon antd ở màn theo Figma |
| `src/shared/components/ui/icons.ts` | Re-export icon `@ant-design/icons` cho Server Component (import thẳng sẽ lỗi build) |
| `src/shared/components/ui/FormField.tsx` | Khung label + `*` bắt buộc + dòng lỗi cho các control |
| `src/shared/components/ui/AppButton.tsx` | Nút: `variant` = `<màu>-<kiểu>` (6 màu × 6 kiểu, vd `primary-outline`, `danger-soft`) + tên tắt; size xs–xl; icon trái/phải |
| `src/shared/components/ui/AppInput.tsx` | Ô nhập: text, password, link, money, phone, unit, action...; `clearable`; `unitInside` (đơn vị nằm trong ô) |
| `src/shared/components/ui/AppInputDate.tsx` | Chọn ngày/tháng/năm/khoảng; giá trị là chuỗi `DD/MM/YYYY`...; cảm ứng: bánh xe từ đáy |
| `src/shared/components/ui/AppSelect.tsx` | Select: chọn nhiều, checkbox/icon/avatar, tìm không dấu, chọn tất cả |
| `src/shared/components/ui/AppTextarea.tsx` | Ô nhập nhiều dòng |
| `src/shared/components/ui/AppSearch.tsx` | Ô tìm kiếm: `onChange` khi gõ, `onSearch` khi Enter / xoá; `icon` thay kính lúp |
| `src/shared/components/ui/AppPagination.tsx` | Phân trang: tổng, số dòng/trang, đi đến trang; `itemRender` đổi nút ‹ › |
| `src/shared/components/ui/AppModal.tsx` | Modal form: Hủy bỏ / Lưu nháp / Xác nhận |
| `src/shared/components/ui/ModalConfirm.tsx` | Hộp thoại xác nhận (xoá...) |
| `src/shared/components/ui/SectionCard.tsx` | Khung khối nội dung: vạch đỏ + tiêu đề + "Xem tất cả →" (đổi chữ qua `moreLabel`) hoặc `extra` bên phải; `className` cho biến thể ( HTML thuần, dùng được từ Server Component) |
| `src/shared/components/ui/SupportBox.tsx` | Khối "Hỗ trợ doanh nghiệp" (đầu xanh, 4 link từ `siteConfig.supportLinks`), dùng ở trang chủ + Giới thiệu |
| `src/shared/components/ui/PageHero.tsx` | Dải đầu trang con: breadcrumb (JSON-LD) + `<h1>` (hoặc `<p>` qua `titleAs`) + mô tả + `actions` nút bên phải + `aside` trang trí góc phải; trang bọc trong `.page-full` để tràn viền |
| `src/shared/components/ui/FileList.tsx` | Danh sách tệp tải về (icon PDF, tên, dung lượng, nút tải); `icon`/`downloadIcon` đổi icon |
| `src/shared/components/ui/ShareButtons.tsx` | Nút chia sẻ Facebook / Zalo / Sao chép liên kết (client); `variant="outline"` + `withPrint` cho trang chi tiết tin |
| `src/shared/components/ui/MobileAppBar.tsx` | Thanh "‹ Tiêu đề + Tìm kiếm + Chuông" cho trang con trên điện thoại; có nó thì CSS ẩn dải logo header và PageHero |
| `src/shared/components/ui/CarouselDots.tsx` | Chấm vị trí cho danh sách cuộn ngang (client), vd sự kiện trang chủ trên điện thoại |
| `src/shared/components/ui/AppTreeSelect.tsx` | Cây phân cấp có tìm kiếm, chọn node, nút ⋮ |
| `src/shared/components/ui/AppFilePreview.tsx` | Xem trước PDF, tải file |
| `src/shared/components/ui/AppTooltip.tsx` | Tooltip antd, trên cảm ứng bỏ đi (iOS nuốt lần chạm đầu). Dùng thay `Tooltip` |
| `src/shared/components/ui/WheelDatePicker.tsx` | Bảng từ đáy cuộn cột Ngày/Tháng/Năm; AppInputDate dùng trên cảm ứng |
| `src/shared/hooks/useIsTouch.ts` | `useIsTouch()`: thiết bị cảm ứng (`pointer: coarse`), server luôn false |
| `src/shared/hooks/useSwipeDownClose.ts` | `useSwipeDownClose(open, onClose, className)`: vuốt xuống để đóng bảng trượt từ đáy (bảng lọc điện thoại) như bấm ×; dùng ở 4 bảng lọc |
| `src/shared/components/ui/GlobalLoader.tsx` | Overlay loading toàn màn hình (đã gắn ở layout) |
| `src/shared/components/ui/Breadcrumb.tsx` | Wrapper client của Breadcrumb antd |
| `src/shared/components/seo/Breadcrumb.tsx` | Breadcrumb trang chi tiết: UI + JSON-LD BreadcrumbList |
| `src/shared/components/seo/JsonLd.tsx` | Thẻ `<script type="application/ld+json">` (đã escape XSS) |

## features: màn hình theo tính năng (không dùng chung)
| File | Dùng để làm gì |
|---|---|
| `src/features/gioi-thieu/AboutParts.tsx` | Khối chung 2 trang Giới thiệu: `AboutIntro`, `AboutContact` (variant `actions` cho điện thoại), `AboutSidebar` |
| `src/features/su-kien/PublicEventList.tsx` | Phần client trang /su-kien: thanh lọc, tab trạng thái, khối có sắp xếp + phân trang 4 thẻ, thẻ sự kiện |
| `src/features/su-kien/DnEventList.tsx` | Danh sách sự kiện DN: bộ lọc (gập trên điện thoại), sắp xếp, thẻ có nút đăng ký/QR/kết quả, phân trang |
| `src/features/su-kien/MyEventList.tsx` | Sự kiện của tôi: thống kê, lọc theo trạng thái đăng ký, thẻ có mã vé, nhắc check-in |
| `src/features/su-kien/EventParts.tsx` | Mảnh dùng chung: `DateBox`, `EventPill`, `EventTags`, `EventStats`, `STATUS_TONE` |
| `src/features/su-kien/EventRegisterButton.tsx` | Nút đăng ký tự đổi theo tình trạng (Đăng ký / Xem mã QR / lý do khoá), giữ popup riêng |
| `src/features/su-kien/RegisterModal.tsx` | Popup đăng ký tham dự (tối đa 3 người) + popup lỗi |
| `src/features/su-kien/TicketModal.tsx` | Popup vé QR (đăng ký thành công / xem mã QR): tải vé (in), thêm vào lịch |
| `src/features/su-kien/CheckInModal.tsx` | Popup check-in: quét/nhập mã QR → thành công (bảng thông tin) / lỗi (Quét lại); kiểm tra ở `checkInEvent` |
| `src/features/su-kien/MobileScreen.tsx` | Màn toàn màn hình trên điện thoại (`MobileScreen`, thanh tiêu đề riêng) + hook `useIsMobile`; dùng cho màn quét QR check-in và vé QR |
| `src/features/su-kien/PublicEventActions.tsx` | Hàng nút chi tiết sự kiện (trang công khai /su-kien/[slug]): đăng ký, lịch, yêu thích, chia sẻ |
| `src/features/su-kien/EventTabs.tsx`, `EventExportButtons.tsx` | Tab Tất cả / Sự kiện của tôi; nút In danh sách, Kết xuất Excel (.csv) |
| `src/features/su-kien/ReportShare.tsx` | Hàng chia sẻ cuối bài tổng hợp: Facebook, Zalo, sao chép liên kết, In |
| `src/features/su-kien/useRegistrations.ts`, `TicketIcon.tsx` | Hook đọc đăng ký (useSyncExternalStore); icon vé SVG |
| `src/features/su-kien/EventShell.tsx` | Khung trang quản lý sự kiện: dải tiêu đề (đường dẫn, h1, nút ‹ trên điện thoại, nút thao tác), menu con (`subnav`) + theme antd riêng (#1458a8, ô 40px, token Tabs/Segmented/Switch theo Figma) |
| `src/features/su-kien/EventList.tsx` | Quản lý sự kiện (/quan-ly-su-kien) - danh sách: ô thống kê lọc, tìm kiếm, bảng (máy tính) / thẻ (điện thoại), xuất CSV |
| `src/features/su-kien/EventForm.tsx` | Form thêm/sửa: máy tính 1 trang 2 cột, điện thoại 3 bước; kiểm tra bắt buộc |
| `src/features/su-kien/EventDetail.tsx` | Chi tiết: thẻ đầu, thanh bước, tab thông tin; nút đổi theo trạng thái |
| `src/features/su-kien/AttendeesTab.tsx`, `SummaryTab.tsx` | Tab doanh nghiệp tham dự (bảng, biểu đồ check-in) và tab bài tổng hợp (xem trước, đăng bài) |
| `src/features/su-kien/SummaryForm.tsx` | Soạn bài tổng hợp sau sự kiện |
| `src/features/su-kien/EventDialog.tsx`, `EventActions.tsx` | Hộp thoại (modal máy tính / bottom sheet cảm ứng): `EventDialog` xác nhận căn giữa, `EventPanel` biểu mẫu / bảng, `SHEET` (props Drawer đáy dùng lại); gửi duyệt, đăng tải, xoá dùng chung |
| `src/features/su-kien/CatalogScreen.tsx` | Khung chung màn danh mục: tìm kiếm, bảng / thẻ, form thêm sửa theo cấu hình trường, xoá (chỉ khi chưa gắn sự kiện), gộp |
| `src/features/su-kien/EventCatalogs.tsx` | Cấu hình `OrganizerList`, `FormatList`, `TagList` dùng CatalogScreen |
| `src/features/su-kien/CompanyList.tsx` | Doanh nghiệp tham dự: thống kê, tìm kiếm, bảng / thẻ, hộp thoại lịch sử tham dự |
| `src/features/su-kien/parts.tsx` | `EvTag`, `EventSteps`, `InfoGrid`, `AgendaTable`, `HistoryList`, `CoverPlaceholder`, `UploadBox`, `downloadCsv`, `evPagerItem` (nút ‹ › phân trang) |
| `src/features/su-kien/ReviewList.tsx` | Hàng chờ Kiểm duyệt nội dung: ô thống kê, tab Sự kiện / Bài tổng hợp (điện thoại: Segmented), tìm kiếm, bảng / thẻ "Xem xét" |
| `src/features/su-kien/ReviewDetail.tsx` | Xem xét sự kiện hoặc bài tổng hợp: danh mục kiểm tra, ý kiến, hộp thoại Phê duyệt / Từ chối (lý do thường gặp) |
| `src/features/van-ban-phap-luat/LegalDocList.tsx` | Danh sách Văn bản pháp luật: bộ lọc nháp (áp dụng khi bấm Tìm kiếm), sắp xếp, kết xuất, in, lưới thẻ, phân trang |
| `src/features/tin-tuc/NewsBoard.tsx` | Phần client `/tin-tuc`: khung lọc (bộ lọc nâng cao gập/mở), Tin nổi bật, Tin tức mới nhất + phân trang, nhận cột phải qua prop `aside` |
| `src/features/tin-tuc/NewsParts.tsx` | Mảnh dùng chung Tin tức: `NewsThumb`, `NewsTag`, `NewsDate`, `CategoryBox`, `MostViewedBox`, `KeywordBox`, `SideNewsBox`, `NewsMiniCard` |
| `src/features/tin-tuc/NewsletterBox.tsx` | Khối Đăng ký nhận bản tin (kiểm tra email, chưa có API) |
| `src/features/van-ban-phap-luat/HeroBars.tsx` | Biểu đồ cột trang trí góc phải dải đầu trang (PageHero `aside`), dùng ở Văn bản pháp luật, Chương trình hỗ trợ |
| `src/features/ket-noi-doi-tac/PartnerConnect.tsx` | Kết nối đối tác: thống kê, tìm kiếm, 2 khối kêu gọi, 3 khối carousel (máy tính) / danh sách (điện thoại) |
| `src/features/chuong-trinh-ho-tro/ProgramBoard.tsx` | Chương trình hỗ trợ: 2 cột Trung ương / Địa phương, nhóm Hỗ trợ chung / trọng tâm, tìm kiếm không dấu |
| `src/features/thu-tuc-hanh-chinh/ApplicationForm.tsx`, `AttachmentForm.tsx`, `ReviewForm.tsx` | Nộp hồ sơ: biểu mẫu (bước 1), đính kèm (bước 2), kiểm tra và xác nhận gửi (bước 3) |
| `src/features/thu-tuc-hanh-chinh/ApplicationProgress.tsx` | Thanh tiến độ 4 bước |
| `src/features/thu-tuc-hanh-chinh/draft.ts` | Lưu nháp trên trình duyệt; xuất lại `REQUIRE_VALIDATION` |
| `src/features/ho-so/DossierList.tsx`, `DossierDetailModal.tsx`, `status.tsx` | Hồ sơ của tôi: bảng + lọc, hộp chi tiết, nhãn trạng thái |
| `src/features/ho-so/DossierAccountAside.tsx`, `SupplementForm.tsx` | Cột tài khoản dùng chung; bảng chọn tệp và nút gửi của trang bổ sung tài liệu |
| `src/features/ho-so-doanh-nghiep/EnterpriseList.tsx` | Hồ sơ doanh nghiệp: bộ lọc, lưới/danh sách thẻ, bảng lọc trên điện thoại |
| `src/features/phan-anh-kien-nghi/FeedbackScreen.tsx`, `FeedbackForm.tsx`, `MyFeedbackList.tsx`, `FeedbackSidebar.tsx` | Trang phản ánh: tab, biểu mẫu gửi (tệp, mã xác nhận, xem trước), danh sách của tôi, cột phải |
| `src/features/phan-anh-kien-nghi/AdminFeedbackList.tsx`, `AdminFeedbackDetail.tsx` | Màn quản trị: danh sách chờ tiếp nhận; chi tiết và xử lý phản ánh |
| `src/features/bieu-mau/FormList.tsx` | Danh sách form, thao tác theo quyền |
| `src/features/bieu-mau/FormBuilder.tsx` | Builder: máy tính 3 cột kéo thả; điện thoại (≤ 860px) nút "+", menu ⋮, xem trước phủ kín; lưu form |
| `src/features/bieu-mau/AddFieldModal.tsx` | Bảng trượt từ đáy (bottom sheet) chọn loại trường + vị trí thêm (builder khổ điện thoại) |
| `src/features/bieu-mau/useThemeVars.ts` | Biến CSS `--eform-*` từ theme antd; gắn lại trong modal/drawer vì render qua portal |
| `src/features/bieu-mau/FieldPalette.tsx` | Bảng loại trường kéo thả, `fieldTypeIcons`, `PaletteLabel` |
| `src/features/bieu-mau/FieldEditor.tsx` | Panel sửa một trường (kể cả điều kiện hiển thị) |
| `src/features/bieu-mau/FormRenderer.tsx` | Vẽ form để điền: nhiều bước, điều kiện, validate (dùng cho trang điền + xem trước) |
| `src/features/bieu-mau/FileInput.tsx` | Control tải file trong form |
| `src/features/bieu-mau/FillForm.tsx` | Trang điền form + lưu bài nộp |
| `src/features/bieu-mau/SubmissionList.tsx` | Bảng bài nộp, xem chi tiết, tải file |
| `src/features/bieu-mau/useRole.ts`, `RoleSwitcher.tsx`, `RequireRole.tsx` | Phân quyền MÔ PHỎNG (mặc định Quản trị; `RoleSwitcher` đã gỡ khỏi header theo Figma, chưa gắn ở đâu), bỏ khi có đăng nhập thật |
| `src/features/market-info/MarketInfo.tsx`, `MarketIcons.tsx` | Trang thị trường: tìm kiếm, carousel, ô ngành/thị trường, báo cáo mới; icon lấy từ SVG Figma |
| `src/features/market-info/ReportList.tsx` | Báo cáo ngành / thị trường (cùng giao diện, khác `config`): cột Tìm nhanh, tab Tìm nhanh / Tìm nâng cao, lưới 6 thẻ/trang (web); ô tìm, thẻ điều kiện, danh sách tự tải thêm, bảng lọc trượt 2 tab (điện thoại) |
| `src/features/market-info/SupplierDetail.tsx` | Chi tiết nhà cung cấp: thẻ thông tin + giới thiệu, ấn phẩm (tìm, sắp xếp theo ngày, bảng + phân trang trên web; thẻ + "Tải thêm" trên điện thoại) |
| `src/features/market-info/PublicationDetail.tsx`, `PublicationActions.tsx` | Chi tiết ấn phẩm / báo cáo: thẻ chính (thông tin, mô tả, bìa) + 2 khối liên quan (server); nút Tải về / Xem trực tuyến (client) |

## mobile/: app React Native (project riêng, xem `mobile/CLAUDE.md`, `docs/mobile-app.md`)
App không chứa code web; 3 màn (Trang chủ, Tin tức, Doanh nghiệp) là WebView mở web này, các màn khác native (gluestack-ui + NativeWind).
`mobile/src/` chia thư mục giống `src/` của web. Liên hệ với web qua `src/core/constants/app-bridge.ts` (web) ↔
`mobile/src/core/constants/app-bridge.ts` (app, bản chép), sửa một bên thì sửa cả hai.

| File | Dùng để làm gì |
|---|---|
| `mobile/src/app/_layout.tsx` | CSS toàn app, GluestackUIProvider, Stack gốc |
| `mobile/src/app/(tabs)/_layout.tsx` | Tab đáy native 5 mục |
| `mobile/src/app/(tabs)/index.tsx`, `tin-tuc.tsx`, `ho-tro.tsx` | 3 màn WebView: `/`, `/tin-tuc`, `/ho-tro-doanh-nghiep` |
| `mobile/src/app/(tabs)/thu-tuc.tsx`, `them.tsx` | Tab native: Thủ tục (khung tạm), Thêm |
| `mobile/src/app/tai-khoan.tsx`, `thong-bao.tsx`, `ho-so-cua-toi.tsx`, `dang-phat-trien.tsx` | Màn native mở chồng (khung tạm) |
| `mobile/src/config/env.ts` | `WEB_URL` (từ env; Android đổi localhost → 10.0.2.2) |
| `mobile/src/core/constants/app-bridge.ts` | Bản chép hợp đồng, kiểm tra tin nhắn, `nativeHrefFor` (path web → route native) |
| `mobile/src/core/utils/helpers/slugify.ts` | `normalizeText` (chép từ web) |
| `mobile/src/shared/components/ui/actionsheet`, `button`, `input`, `select`, `gluestack-ui-provider` | Component gluestack-ui (CLI thêm vào, sửa được) |
| `mobile/src/shared/components/ui/AppButton.tsx`, `AppSearch.tsx`, `AppSelect.tsx` | Nút, ô tìm, ô chọn (trượt từ đáy), cùng tên vai trò với App* của web |
| `mobile/src/shared/components/ui/SectionTitle.tsx`, `EmptyState.tsx`, `NativePlaceholder.tsx` | Tiêu đề khối vạch đỏ, trạng thái rỗng, khung tạm màn chưa làm |
| `mobile/src/shared/components/webview/PortalWebView.tsx` | WebView dùng chung: gắn `in-app`, nhận tin nhắn, quay lại, kéo tải lại, mất mạng |
| `mobile/src/layouts/header/AppHeader.tsx` | Header gradient navy chung mọi màn (‹, tiêu đề, Tìm kiếm, Thông báo) |
| `mobile/src/styles/global.css`, `theme.ts` | Token màu NativeWind (`bg-brand`, `text-ink`...) và `colors` cho code TS; khớp `--brand-*` của web |
| `mobile/.env`, `mobile/.env.production` | Địa chỉ web khi dev (localhost) / khi phát hành (domain https); `.env.local` ghi đè trên máy, không commit |
| `mobile/app.json`, `babel.config.js`, `metro.config.js`, `postcss.config.mjs` | Cấu hình Expo, NativeWind v5 (lưu ý trong `mobile/CLAUDE.md`) |
