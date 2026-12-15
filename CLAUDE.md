@AGENTS.md

# Quy ước bắt buộc

## Render
- Page và layout mặc định là **Server Component**. KHÔNG đặt `'use client'` cho page/layout.
- antd chỉ dùng qua `src/shared/components/ui/`:
  - Component đơn giản: thêm vào `src/shared/components/ui/antd.ts` (re-export, `'use client'`).
  - Component cần map props/JSX (vd Breadcrumb): viết wrapper riêng trong `shared/components/ui/`.
  - Form/UI dùng lại trước khi tự viết: `AppButton`, `AppInput`, `AppInputDate`, `AppSelect`, `AppTextarea`, `AppSearch`,
    `AppPagination`, `AppModal`, `ModalConfirm`, `AppTreeSelect`, `AppFilePreview` (xem README).
- Từ Server Component chỉ dùng component antd cấp cao (`Card`), không dùng `Card.Meta`.
- Nội dung chính (h1, đoạn văn, danh sách) viết bằng HTML thuần trong Server Component.

## ĐỌC TRƯỚC KHI CODE: bản đồ file
Trước khi sửa hay thêm code, đọc bảng này để biết thứ cần dùng đã có ở đâu; dùng lại, không viết trùng.
Mỗi file trong `src/` có comment đầu file giải thích chi tiết hơn.

### Route và khung app
| File | Dùng để làm gì |
|---|---|
| `src/app/layout.tsx` | Root layout: metadataBase, font, AntdRegistry + AntdProvider, Header/Footer, GlobalLoader, JSON-LD Organization/WebSite |
| `src/app/(marketing)/page.tsx` | Trang chủ `/` (mẫu trang tĩnh chuẩn SEO) |
| `src/app/(marketing)/about/page.tsx` | `/about`: Giới thiệu Cổng (PageHero + 2 cột, Figma 509:707) |
| `src/app/(marketing)/about/gioi-thieu-cuc/page.tsx` | `/about/gioi-thieu-cuc`: Giới thiệu Cục (chức năng nhiệm vụ, tệp đính kèm; Figma 766:7432) |
| `src/app/(marketing)/su-kien/page.tsx` | `/su-kien`: Sự kiện doanh nghiệp, trang chung (lọc, tab trạng thái, 3 khối thẻ; `?trang-thai=` mở tab; Figma 580:3100) |
| `src/app/(marketing)/su-kien/danh-sach/page.tsx` | `/su-kien/danh-sach`: sự kiện cho Người dùng DNNVV (bộ lọc bên, đăng ký trên thẻ, in/xuất; Figma 767:3246) |
| `src/app/(marketing)/su-kien/cua-toi/page.tsx` | `/su-kien/cua-toi`: Sự kiện của tôi (đã đăng ký, vé QR, check-in; noIndex; Figma 767:4154) |
| `src/app/(marketing)/su-kien/[slug]/page.tsx` | `/su-kien/[slug]`: chi tiết sự kiện (JSON-LD Event, đăng ký, lịch, sự kiện liên quan; Figma 767:3627) |
| `src/app/(marketing)/su-kien/tong-hop/[slug]/page.tsx` | `/su-kien/tong-hop/[slug]`: bài tổng hợp kết quả sự kiện (số liệu, nội dung, hình ảnh, tài liệu, chia sẻ/in; Figma 797:5240) |
| `src/app/(marketing)/blog/page.tsx` | `/blog`, danh sách bài viết |
| `src/app/(marketing)/blog/[slug]/page.tsx` | `/blog/[slug]`, mẫu trang chi tiết / route động (generateStaticParams, generateMetadata, Breadcrumb, JSON-LD) |
| `src/app/not-found.tsx` | Trang 404 (noIndex) |
| `src/app/(marketing)/e-form/page.tsx` | `/e-form`, danh sách form (noIndex, không vào sitemap vì dữ liệu nằm ở trình duyệt) |
| `src/app/(marketing)/e-form/[id]/page.tsx` | `/e-form/[id]`, điền form |
| `src/app/(marketing)/e-form/[id]/edit/page.tsx` | `/e-form/[id]/edit`, builder (chỉ Quản trị) |
| `src/app/(marketing)/e-form/[id]/submissions/page.tsx` | `/e-form/[id]/submissions`, bài nộp (chỉ Quản trị) |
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
| `src/app/sitemap.ts` | `/sitemap.xml`, thêm route tĩnh vào `staticRoutes` |
| `src/app/robots.ts` | `/robots.txt` |
| `src/proxy.ts` | Proxy Next 16 (middleware cũ): gọi `authGuard` cho route trong `config.matcher` |
| `src/layouts/header/Header.tsx` | Header: logo APED + tên cơ quan, liên kết nhanh, nút Đăng nhập; gắn Nav + MobileTabBar |
| `src/layouts/header/Nav.tsx` | Menu chính dải xanh từ `siteConfig.nav` (tô mục đang xem, danh mục thả xuống); `NavMenuList`, `isActivePath` dùng chung |
| `src/layouts/header/MobileTabBar.tsx` | Tab đáy trên điện thoại (≤ 860px) + bottom sheet Hỗ trợ DN / Thêm; `also` cho tab sáng ở trang con (Tin tức ⊃ /su-kien, /quan-ly-su-kien) |
| `src/layouts/header/MobileMenuButton.tsx` | Nút ☰ header điện thoại: phát sự kiện `OPEN_MOBILE_MENU`, MobileTabBar mở sheet "Thêm" |
| `src/layouts/header/HeaderAccount.tsx` | Ô tài khoản header khi đã đăng nhập (avatar, tên) + menu Danh sách sự kiện / Sự kiện của tôi |
| `src/layouts/footer/Footer.tsx` | Footer gradient 4 cột từ `siteConfig.footer` |

### Cấu hình
| File | Dùng để làm gì |
|---|---|
| `src/config/env.ts` | Nơi DUY NHẤT đọc `process.env` (`siteUrl`, `apiBaseUrl`) |
| `src/styles/theme.ts` | Theme antd (màu chủ đạo, bo góc, font) |
| `src/styles/globals.css` | CSS toàn cục: biến màu `--brand-*`, khung header/menu/footer, class component App*, SectionCard, trang chủ |
| `src/shared/providers/AntdProvider.tsx` | ConfigProvider (theme, locale vi), dayjs locale vi, `<App>` cho `App.useApp()`; cảm ứng: chữ ô nhập 16px |
| `capacitor.config.ts` | Cấu hình mobile app Capacitor: appId, `server.url` (env `CAP_SERVER_URL`), trang mất mạng |
| `mobile/www/` | Trang tĩnh của app: `offline.html` (mất mạng), `index.html` (bắt buộc có) |
| `android/`, `ios/` | Project native do Capacitor sinh ra; mở bằng `npm run cap:android` / `npm run cap:ios` |
| `src/shared/providers/NativeAppBridge.tsx` | Chỉ chạy trong app: class `is-native-app` trên `<html>`, nút Back Android |

### core: logic không có giao diện
| File | Dùng để làm gì |
|---|---|
| `src/core/constants/api-endpoints.ts` | `API`: MỌI path API, nhóm theo service backend |
| `src/core/constants/site.ts` | `siteConfig`: tên, mô tả, domain, ảnh OG, cơ quan, menu (có menu con; Tin tức chứa các mục Sự kiện), liên kết nhanh, footer |
| `src/core/guard/auth-guard.ts` | Chặn route chưa đăng nhập → `/login?returnUrl=`; đã đăng nhập vào `/login` → `/` |
| `src/core/services/http-client.ts` | `request()`: fetch + chuỗi interceptor, ném `HttpError` khi status ngoài 2xx |
| `src/core/services/api.ts` | `api.getList / getDetail / saveOrUpdate / delete`: gọi API từ màn hình |
| `src/core/services/auth.ts` | `authService`: token (cookie), user (localStorage), `logout()` |
| `src/core/services/loader.ts` | `loaderService`: state "đang tải" dùng chung (mẫu cho state chung khác) |
| `src/core/services/posts.ts` | Dữ liệu blog mẫu + `getPost(slug)` |
| `src/core/services/events.ts` | Quản lý / phê duyệt sự kiện (/quan-ly-su-kien, /phe-duyet-su-kien): `getEvents()`, `getEvent(id)` (dữ liệu mẫu), `isEventReview` / `isSummaryReview` (hàng chờ duyệt) + nhãn/tông trạng thái sự kiện, bài tổng hợp, hình thức, danh mục chọn |
| `src/core/services/event-catalog.ts` | Dữ liệu mẫu menu con sự kiện: `getCompanies`, `getOrganizers`, `getFormats`, `getTags`, `TAG_COLORS`, `ORGANIZER_TYPES` |
| `src/core/services/procedures.ts` | Thủ tục hành chính: danh sách, chi tiết, thành phần hồ sơ, kết quả gửi (dữ liệu mẫu) |
| `src/core/services/dossiers.ts` | `getDossiers()` + nội dung chi tiết hồ sơ (dữ liệu mẫu) |
| `src/core/services/home.ts` | `getHomeData()`: tin nổi bật, tin mới, sự kiện cho trang chủ (dữ liệu mẫu) |
| `src/core/services/about.ts` | `getPortalAbout()`, `getAgencyAbout()`: nội dung 2 trang Giới thiệu (dữ liệu mẫu theo Figma) |
| `src/core/services/public-events.ts` | Sự kiện công khai /su-kien (dữ liệu mẫu theo Figma): `getEvents`, `getEventDetail`, `getRelatedEvents`, nhãn trạng thái/hình thức, `formatEventTime`, `canRegister`, `dateKey` |
| `src/core/services/event-reports.ts` | `getReport`, `getReports`: bài tổng hợp sự kiện (dữ liệu mẫu); sự kiện trỏ tới bài qua `reportSlug` |
| `src/core/services/event-registrations.ts` | Đăng ký tham dự của doanh nghiệp (localStorage + 3 đăng ký mẫu): `registerEvent`, `getRegistrations`, `CURRENT_COMPANY` |
| `src/core/services/current-user.ts` | Tài khoản DN giả lập (`DEMO_DN_LOGIN`, `CURRENT_DN_USER`) tới khi có đăng nhập; tắt cờ để về nút Đăng nhập; `DEMO_NOTIFICATION_COUNT` cho badge chuông |
| `src/core/services/legal-docs.ts` | Văn bản pháp luật (dữ liệu mẫu): `getLegalDocs`, `getLegalDoc(slug)`, nhãn loại/lĩnh vực/cơ quan, `toIsoDate` |
| `src/core/services/companies.ts` | Hồ sơ DNNVV (dữ liệu mẫu 400 DN): `getCompanies`, `COMPANY_TYPE_LABELS`, `COMPANY_SECTORS`, `PROVINCE_DISTRICTS` |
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
| `src/core/utils/constants/auth.ts` | `TOKEN_KEY`, `USER_KEY`, `REMEMBER_USERNAME_KEY`, `LOGIN_PATH` |
| `src/core/utils/helpers/jwt.ts` | `decodeJwt`, `isTokenExpired` |
| `src/core/utils/helpers/seo-metadata.ts` | `buildMetadata`, `absoluteUrl` |
| `src/core/utils/helpers/seo-schema.ts` | Builder JSON-LD: Organization, WebSite, BreadcrumbList, Article, Event |
| `src/core/utils/helpers/slugify.ts` | `normalizeText` (bỏ dấu, tìm không dấu), `slugify` (tạo URL) |
| `src/core/utils/helpers/platform.ts` | `isNativeApp()`, `getPlatform()`: nơi DUY NHẤT phân biệt app/web (chỉ đúng phía client) |

### shared: component dùng chung
| File | Dùng để làm gì |
|---|---|
| `src/shared/components/ui/antd.ts` | Re-export antd cho Server Component (`Button`, `Card`, `Tag`) |
| `src/shared/components/ui/icons.ts` | Re-export icon `@ant-design/icons` cho Server Component (import thẳng sẽ lỗi build) |
| `src/shared/components/ui/FormField.tsx` | Khung label + `*` bắt buộc + dòng lỗi cho các control |
| `src/shared/components/ui/AppButton.tsx` | Nút: `variant` = `<màu>-<kiểu>` (6 màu × 6 kiểu, vd `primary-outline`, `danger-soft`) + tên tắt; size xs–xl; icon trái/phải |
| `src/shared/components/ui/AppInput.tsx` | Ô nhập: text, password, link, money, phone, unit, action...; `clearable` |
| `src/shared/components/ui/AppInputDate.tsx` | Chọn ngày/tháng/năm/khoảng; giá trị là chuỗi `DD/MM/YYYY`...; cảm ứng: bánh xe từ đáy |
| `src/shared/components/ui/AppSelect.tsx` | Select: chọn nhiều, checkbox/icon/avatar, tìm không dấu, chọn tất cả |
| `src/shared/components/ui/AppTextarea.tsx` | Ô nhập nhiều dòng |
| `src/shared/components/ui/AppSearch.tsx` | Ô tìm kiếm: `onChange` khi gõ, `onSearch` khi Enter / xoá |
| `src/shared/components/ui/AppPagination.tsx` | Phân trang: tổng, số dòng/trang, đi đến trang |
| `src/shared/components/ui/AppModal.tsx` | Modal form: Hủy bỏ / Lưu nháp / Xác nhận |
| `src/shared/components/ui/ModalConfirm.tsx` | Hộp thoại xác nhận (xoá...) |
| `src/shared/components/ui/SectionCard.tsx` | Khung khối nội dung: vạch đỏ + tiêu đề + "Xem tất cả →" (đổi chữ qua `moreLabel`) hoặc `extra` bên phải; `className` cho biến thể ( HTML thuần, dùng được từ Server Component) |
| `src/shared/components/ui/SupportBox.tsx` | Khối "Hỗ trợ doanh nghiệp" (đầu xanh, 4 link từ `siteConfig.supportLinks`), dùng ở trang chủ + Giới thiệu |
| `src/shared/components/ui/PageHero.tsx` | Dải đầu trang con: breadcrumb (JSON-LD) + `<h1>` (hoặc `<p>` qua `titleAs`) + mô tả + `actions` nút bên phải + `aside` trang trí góc phải; trang bọc trong `.page-full` để tràn viền |
| `src/shared/components/ui/FileList.tsx` | Danh sách tệp tải về (icon PDF, tên, dung lượng, nút tải) |
| `src/shared/components/ui/ShareButtons.tsx` | Nút chia sẻ Facebook / Zalo / Sao chép liên kết (client) |
| `src/shared/components/ui/MobileAppBar.tsx` | Thanh "‹ Tiêu đề + Tìm kiếm + Chuông" cho trang con trên điện thoại; có nó thì CSS ẩn dải logo header và PageHero |
| `src/shared/components/ui/CarouselDots.tsx` | Chấm vị trí cho danh sách cuộn ngang (client), vd sự kiện trang chủ trên điện thoại |
| `src/shared/components/ui/AppTreeSelect.tsx` | Cây phân cấp có tìm kiếm, chọn node, nút ⋮ |
| `src/shared/components/ui/AppFilePreview.tsx` | Xem trước PDF, tải file |
| `src/shared/components/ui/AppTooltip.tsx` | Tooltip antd, trên cảm ứng bỏ đi (iOS nuốt lần chạm đầu). Dùng thay `Tooltip` |
| `src/shared/components/ui/WheelDatePicker.tsx` | Bảng từ đáy cuộn cột Ngày/Tháng/Năm; AppInputDate dùng trên cảm ứng |
| `src/shared/hooks/useIsTouch.ts` | `useIsTouch()`: thiết bị cảm ứng (`pointer: coarse`), server luôn false |
| `src/shared/components/ui/GlobalLoader.tsx` | Overlay loading toàn màn hình (đã gắn ở layout) |
| `src/shared/components/ui/Breadcrumb.tsx` | Wrapper client của Breadcrumb antd |
| `src/shared/components/seo/Breadcrumb.tsx` | Breadcrumb trang chi tiết: UI + JSON-LD BreadcrumbList |
| `src/shared/components/seo/JsonLd.tsx` | Thẻ `<script type="application/ld+json">` (đã escape XSS) |

### features: màn hình theo tính năng (không dùng chung)
| File | Dùng để làm gì |
|---|---|
| `src/features/about/AboutParts.tsx` | Khối chung 2 trang Giới thiệu: `AboutIntro`, `AboutContact` (variant `actions` cho điện thoại), `AboutSidebar` |
| `src/features/events/PublicEventList.tsx` | Phần client trang /su-kien: thanh lọc, tab trạng thái, khối có sắp xếp + phân trang 4 thẻ, thẻ sự kiện |
| `src/features/events/DnEventList.tsx` | Danh sách sự kiện DN: bộ lọc (gập trên điện thoại), sắp xếp, thẻ có nút đăng ký/QR/kết quả, phân trang |
| `src/features/events/MyEventList.tsx` | Sự kiện của tôi: thống kê, lọc theo trạng thái đăng ký, thẻ có mã vé, nhắc check-in |
| `src/features/events/EventParts.tsx` | Mảnh dùng chung: `DateBox`, `EventPill`, `EventTags`, `EventStats`, `STATUS_TONE` |
| `src/features/events/EventRegisterButton.tsx` | Nút đăng ký tự đổi theo tình trạng (Đăng ký / Xem mã QR / lý do khoá), giữ popup riêng |
| `src/features/events/RegisterModal.tsx` | Popup đăng ký tham dự (tối đa 3 người) + popup lỗi |
| `src/features/events/TicketModal.tsx` | Popup vé QR (đăng ký thành công / xem mã QR): tải vé (in), thêm vào lịch |
| `src/features/events/CheckInModal.tsx` | Popup check-in: quét/nhập mã QR → thành công (bảng thông tin) / lỗi (Quét lại); kiểm tra ở `checkInEvent` |
| `src/features/events/MobileScreen.tsx` | Màn toàn màn hình trên điện thoại (`MobileScreen`, thanh tiêu đề riêng) + hook `useIsMobile`; dùng cho màn quét QR check-in và vé QR |
| `src/features/events/PublicEventActions.tsx` | Hàng nút chi tiết sự kiện (trang công khai /su-kien/[slug]): đăng ký, lịch, yêu thích, chia sẻ |
| `src/features/events/EventTabs.tsx`, `EventExportButtons.tsx` | Tab Tất cả / Sự kiện của tôi; nút In danh sách, Kết xuất Excel (.csv) |
| `src/features/events/ReportShare.tsx` | Hàng chia sẻ cuối bài tổng hợp: Facebook, Zalo, sao chép liên kết, In |
| `src/features/events/useRegistrations.ts`, `TicketIcon.tsx` | Hook đọc đăng ký (useSyncExternalStore); icon vé SVG |
| `src/features/events/EventShell.tsx` | Khung trang quản lý sự kiện: dải tiêu đề (đường dẫn, h1, nút ‹ trên điện thoại, nút thao tác), menu con (`subnav`) + theme antd riêng (#1458a8, ô 40px) |
| `src/features/events/EventList.tsx` | Quản lý sự kiện (/quan-ly-su-kien) - danh sách: ô thống kê lọc, tìm kiếm, bảng (máy tính) / thẻ (điện thoại), xuất CSV |
| `src/features/events/EventForm.tsx` | Form thêm/sửa: máy tính 1 trang 2 cột, điện thoại 3 bước; kiểm tra bắt buộc |
| `src/features/events/EventDetail.tsx` | Chi tiết: thẻ đầu, thanh bước, tab thông tin; nút đổi theo trạng thái |
| `src/features/events/AttendeesTab.tsx`, `SummaryTab.tsx` | Tab doanh nghiệp tham dự (bảng, biểu đồ check-in) và tab bài tổng hợp (xem trước, đăng bài) |
| `src/features/events/SummaryForm.tsx` | Soạn bài tổng hợp sau sự kiện |
| `src/features/events/EventDialog.tsx`, `EventActions.tsx` | Hộp thoại (modal máy tính / bottom sheet cảm ứng): `EventDialog` xác nhận căn giữa, `EventPanel` biểu mẫu / bảng; gửi duyệt, đăng tải, xoá dùng chung |
| `src/features/events/CatalogScreen.tsx` | Khung chung màn danh mục: tìm kiếm, bảng / thẻ, form thêm sửa theo cấu hình trường, xoá (chỉ khi chưa gắn sự kiện), gộp |
| `src/features/events/EventCatalogs.tsx` | Cấu hình `OrganizerList`, `FormatList`, `TagList` dùng CatalogScreen |
| `src/features/events/CompanyList.tsx` | Doanh nghiệp tham dự: thống kê, tìm kiếm, bảng / thẻ, hộp thoại lịch sử tham dự |
| `src/features/events/parts.tsx` | `EvTag`, `EventSteps`, `InfoGrid`, `AgendaTable`, `HistoryList`, `CoverPlaceholder`, `UploadBox`, `downloadCsv` |
| `src/features/events/ReviewList.tsx` | Hàng chờ Kiểm duyệt nội dung: ô thống kê, tab Sự kiện / Bài tổng hợp (điện thoại: Segmented), tìm kiếm, bảng / thẻ "Xem xét" |
| `src/features/events/ReviewDetail.tsx` | Xem xét sự kiện hoặc bài tổng hợp: danh mục kiểm tra, ý kiến, hộp thoại Phê duyệt / Từ chối (lý do thường gặp) |
| `src/features/legal-docs/LegalDocList.tsx` | Danh sách Văn bản pháp luật: bộ lọc nháp (áp dụng khi bấm Tìm kiếm), sắp xếp, kết xuất, in, lưới thẻ, phân trang |
| `src/features/legal-docs/HeroBars.tsx` | Biểu đồ cột trang trí góc phải dải đầu trang (PageHero `aside`), dùng ở Văn bản pháp luật, Chương trình hỗ trợ |
| `src/features/companies/CompanyDirectory.tsx` | Tra cứu Hồ sơ DN: khối lọc (máy tính) / sheet Bộ lọc + chip (điện thoại), sắp xếp, lưới thẻ, phân trang |
| `src/features/partner-connect/PartnerConnect.tsx` | Kết nối đối tác: thống kê, tìm kiếm, 2 khối kêu gọi, 3 khối carousel (máy tính) / danh sách (điện thoại) |
| `src/features/support-programs/ProgramBoard.tsx` | Chương trình hỗ trợ: 2 cột Trung ương / Địa phương, nhóm Hỗ trợ chung / trọng tâm, tìm kiếm không dấu |
| `src/features/procedures/ApplicationForm.tsx`, `AttachmentForm.tsx`, `ReviewForm.tsx` | Nộp hồ sơ: biểu mẫu (bước 1), đính kèm (bước 2), kiểm tra và xác nhận gửi (bước 3) |
| `src/features/procedures/ApplicationProgress.tsx` | Thanh tiến độ 4 bước |
| `src/features/procedures/draft.ts` | Lưu nháp trên trình duyệt; công tắc `REQUIRE_VALIDATION` (đang tắt) |
| `src/features/dossiers/DossierList.tsx`, `DossierDetailModal.tsx`, `status.tsx` | Hồ sơ của tôi: bảng + lọc, hộp chi tiết, nhãn trạng thái |
| `src/features/e-form/FormList.tsx` | Danh sách form, thao tác theo quyền |
| `src/features/e-form/FormBuilder.tsx` | Builder: máy tính 3 cột kéo thả; điện thoại (≤ 860px) nút "+", menu ⋮, xem trước phủ kín; lưu form |
| `src/features/e-form/AddFieldModal.tsx` | Bảng trượt từ đáy (bottom sheet) chọn loại trường + vị trí thêm (builder khổ điện thoại) |
| `src/features/e-form/useThemeVars.ts` | Biến CSS `--eform-*` từ theme antd; gắn lại trong modal/drawer vì render qua portal |
| `src/features/e-form/FieldPalette.tsx` | Bảng loại trường kéo thả, `fieldTypeIcons`, `PaletteLabel` |
| `src/features/e-form/FieldEditor.tsx` | Panel sửa một trường (kể cả điều kiện hiển thị) |
| `src/features/e-form/FormRenderer.tsx` | Vẽ form để điền: nhiều bước, điều kiện, validate (dùng cho trang điền + xem trước) |
| `src/features/e-form/FileInput.tsx` | Control tải file trong form |
| `src/features/e-form/FillForm.tsx` | Trang điền form + lưu bài nộp |
| `src/features/e-form/SubmissionList.tsx` | Bảng bài nộp, xem chi tiết, tải file |
| `src/features/e-form/useRole.ts`, `RoleSwitcher.tsx`, `RequireRole.tsx` | Phân quyền MÔ PHỎNG (mặc định Quản trị; `RoleSwitcher` đã gỡ khỏi header theo Figma, chưa gắn ở đâu), bỏ khi có đăng nhập thật |

Thêm, xoá hay đổi vai trò một file thì cập nhật bảng này cùng lúc.

## Gọi API
- Path API khai báo trong `API` (`core/constants/api-endpoints.ts`), không viết URL trong component/service.
- Luôn qua `api` (`core/services/api.ts`) hoặc `request()` (`core/services/http-client.ts`), không gọi `fetch` thẳng.
- Interceptor mới: viết `HttpInterceptorFn` trong `core/interceptors/`, thêm vào mảng `interceptors` trong `core/services/http-client.ts`.

## SEO cho mỗi page mới
- Metadata PHẢI qua `buildMetadata` (`src/core/utils/helpers/seo-metadata.ts`):
  `export const metadata = buildMetadata({ title, description, path })`
  hoặc `generateMetadata` trả về `buildMetadata(...)` với route động.
- Mỗi trang đúng **1 `<h1>`**.
- Thêm route tĩnh vào `staticRoutes` trong `src/app/sitemap.ts` (route động: map từ data).
- Trang chi tiết: có `<Breadcrumb>` (`shared/components/seo/Breadcrumb`) + JSON-LD phù hợp
  (`shared/components/seo/JsonLd` + builder trong `core/utils/helpers/seo-schema.ts`).
- Ảnh: `next/image`, luôn có `alt`, `width`, `height`.
- URL: chữ thường, gạch ngang, không dấu. Dùng `slugify` (`core/utils/helpers/slugify.ts`).
- Domain chỉ đọc từ `siteConfig.url` (env `NEXT_PUBLIC_SITE_URL`). Không hardcode domain.
- Env chỉ đọc trong `src/config/env.ts`.

## Comment và commit (BẮT BUỘC mỗi lần sửa code)
### Comment
- File mới: có comment đầu file (`/** ... */`, sau `'use client'` nếu có) nói file dùng để làm gì, dùng ở đâu, lưu ý gì.
- Mỗi chỗ sửa: comment giải thích **vì sao** sửa/viết như vậy (lý do, ràng buộc, lỗi đã gặp), không chỉ lặp lại code làm gì.
  Ví dụ: `// Đổi pageSize thì về trang 1: trang hiện tại có thể vượt quá số trang mới.`
- Component/hàm export: JSDoc mô tả props/tham số quan trọng, giá trị trả về, ví dụ dùng nếu không hiển nhiên.
- Sửa hành vi thì sửa luôn comment cũ liên quan; không để comment sai với code.
- Thêm/xoá/đổi vai trò file: cập nhật bảng "ĐỌC TRƯỚC KHI CODE" ở trên.

### Commit
- Chỉ commit khi được yêu cầu. Viết message bằng tiếng Việt, theo mẫu:
  ```
  <loại>(<phạm vi>): <tóm tắt ngắn, ≤ 72 ký tự>

  Vì sao: <vấn đề / yêu cầu dẫn tới thay đổi>
  Thay đổi:
  - <file hoặc nhóm file>: <sửa gì, vì sao>
  - ...
  Ảnh hưởng: <màn hình / API / hành vi nào đổi; có phá vỡ tương thích không>
  Kiểm tra: <đã chạy gì: npm run lint, npm run build, thử trên trình duyệt...>
  ```
  `<loại>`: feat (tính năng), fix (sửa lỗi), refactor (sắp xếp lại, không đổi hành vi), docs, style, chore.
- Mỗi commit một việc; không gộp sửa lỗi với refactor không liên quan.
- Trước khi commit: `npm run lint` và `npm run build` phải qua.

## Mobile app (Capacitor)
ĐỌC `docs/mobile-app.md` trước khi sửa bất cứ thứ gì liên quan đến app hoặc thêm màn hình mới.
- App iOS/Android dùng lại giao diện web: WebView mở web đã deploy (`server.url`), không export tĩnh.
  Mọi trang phải chạy tốt ở khổ điện thoại (375px) vì app hiển thị chính trang đó.
- Không dựa vào hover hay kéo thả cho thao tác chính: trong app không có chuột, kéo thả HTML5 không chạy trên cảm ứng.
- Phân biệt app/web chỉ qua `core/utils/helpers/platform.ts`; giao diện khác trong app dùng CSS `.is-native-app`
  (không rẽ nhánh lúc render, tránh lệch hydrate). Tính năng native gom một lớp, component không import plugin trực tiếp.
- Bảng "Khác biệt web và app" trong `docs/mobile-app.md`: xử lý xong mục nào thì cập nhật cột Trạng thái.
- Tooltip dùng `AppTooltip`; bảng có link trong hàng đặt `rowHoverable={!touch}` (iOS nuốt lần chạm đầu nếu trang đổi khi "rê chuột").
- Chọn ngày dùng `AppInputDate`; ô nhập giữ chữ ≥ 16px trên cảm ứng (iOS tự phóng to trang nếu nhỏ hơn).
- Sửa `capacitor.config.ts` hoặc cài plugin Capacitor: chạy `npm run cap:sync`.

## Không thêm khi chưa được yêu cầu
dark mode, i18n, state management, CMS, database, analytics, test framework, Tailwind.

## Lưu ý kỹ thuật
- `cacheComponents` đang TẮT trong `next.config.ts`: AntdRegistry gọi `Math.random()` khi prerender.
- `overrides` ghim `@ant-design/cssinjs` một phiên bản để AntdRegistry và antd dùng chung context.

## Lệnh
- `npm run dev`: dev server
- `npm run build`: build production
- `npm run lint`: ESLint
- `npm run cap:sync`: chép cấu hình + plugin sang `android/`, `ios/` (đặt `CAP_SERVER_URL` để đổi web app mở)
- `npm run cap:ios` / `npm run cap:android`: mở project native bằng Xcode / Android Studio
