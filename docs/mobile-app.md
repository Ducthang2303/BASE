# Mobile app (Capacitor)

Khách yêu cầu có mobile app iOS/Android. App **dùng lại giao diện web**: bản responsive của web
hiển thị trong WebView của Capacitor. Tài liệu này ghi cách làm đã chốt, khung đã dựng, và những
khác biệt web/app còn phải xử lý. Sửa code liên quan đến app thì đọc file này trước.

## Đã chốt

- **Capacitor, app mở web đã deploy** (`server.url` trong `capacitor.config.ts`).
  - Người dùng vẫn tải app từ App Store / Google Play như app bình thường. Mở app ra là trang web
    của mình, không có thanh địa chỉ.
  - Web và app dùng chung một bản web: sửa web là app đổi theo, không phải nộp lại store.
    Chỉ nộp lại khi đổi phần native (`android/`, `ios/`, plugin, icon, quyền).
  - Cần web chạy trên một domain thật (https) thì app mới có chỗ để mở.
- **Không đóng gói web vào app (static export):** project dùng `proxy.ts` và route render trên
  server (`/bieu-mau/[id]`...), không chạy được với `output: 'export'`. Muốn đổi phải sửa route và
  chuyển kiểm tra đăng nhập xuống client, ảnh hưởng SEO của web.
- **Rủi ro cần biết:**
  - Tài liệu Capacitor ghi `server.url` chủ yếu cho lúc phát triển. Dùng chính thức thì mình tự
    lo mất mạng (đã có trang báo lỗi) và tốc độ mở app.
  - Apple hay từ chối app chỉ là "web bọc lại" (App Store Review Guideline 4.2). Phải có tính
    năng native thật, nhất là **thông báo đẩy**, trước khi nộp.

## Khung đã dựng

| File | Vai trò |
|---|---|
| `capacitor.config.ts` | appId, appName, `server.url` (env `CAP_SERVER_URL`), trang lỗi, chừa tai thỏ iOS |
| `mobile/www/offline.html` | Trang hiện khi không tải được web (mất mạng, server lỗi) |
| `mobile/www/index.html` | Capacitor bắt buộc có; chỉ hiện nếu thiếu `server.url` |
| `mobile/www/server-url.js` | Sinh tự động khi `cap sync` (không commit): địa chỉ web cho nút "Thử lại" của trang mất mạng |
| `android/`, `ios/` | Project native do `npx cap add` sinh ra; mở bằng Android Studio / Xcode |
| `src/core/utils/helpers/platform.ts` | `isNativeApp()`, `getPlatform()`: nơi DUY NHẤT phân biệt app/web |
| `src/shared/providers/NativeAppBridge.tsx` | Gắn ở root layout: class `is-native-app` trên `<html>`, nút Back Android |

| `src/shared/hooks/useIsTouch.ts` | `useIsTouch()`: màn cảm ứng (`pointer: coarse`), dùng cho cách tương tác khác trên điện thoại |
| `src/shared/components/ui/AppTooltip.tsx` | Tooltip, trên cảm ứng bỏ đi (iOS nuốt lần chạm đầu) |
| `src/shared/components/ui/WheelDatePicker.tsx` | Bảng trượt từ đáy, cuộn cột Ngày / Tháng / Năm (AppInputDate dùng trên cảm ứng) |

Plugin đã cài: `@capacitor/app` (nút Back, thoát app), `@capacitor/keyboard` (bàn phím co khung app
thay vì đẩy trang; bật thanh ‹ › Xong trên iOS).
Quyền iOS đã khai báo trong `ios/App/App/Info.plist`: camera, micro (chụp ảnh / quay video đính kèm).

## Chạy thử

1. Chạy web: `npm run dev`.
2. Chọn địa chỉ app sẽ mở rồi đồng bộ cấu hình sang project native:
   - Simulator iOS: mặc định `http://localhost:3000`, chạy thẳng `npm run cap:sync`.
   - Android emulator (không thấy localhost của máy): `CAP_SERVER_URL=http://10.0.2.2:3000 npm run cap:sync`.
   - Điện thoại thật: dùng IP máy trong mạng LAN, vd `CAP_SERVER_URL=http://192.168.1.10:3000 npm run cap:sync`.
3. Mở project native và bấm Run:
   - `npm run cap:ios` → Xcode.
   - `npm run cap:android` → Android Studio (cần cài Android Studio + JDK; máy hiện chưa có Java).
4. Bản phát hành: `CAP_SERVER_URL=https://<domain thật> npm run cap:sync`, đổi `appId` trong
   `capacitor.config.ts` (đổi một lần trước khi lên store, sau đó không đổi được), thêm icon và
   màn hình chờ.

Sửa `capacitor.config.ts` hay cài plugin mới thì chạy lại `npm run cap:sync`.

Lưu ý khi chạy thử với `npm run dev`: lần đầu mở một trang, Next phải biên dịch nên có thể quá lâu
và app hiện trang "Không kết nối được". Đợi vài giây rồi bấm "Thử lại". Bản deploy không bị vậy.

## Khác biệt web và app phải xử lý

Giao diện dùng lại được, nhưng nhiều thao tác trong app chạy khác trên web.

| Thao tác | Trên web | Trong app | Cách xử lý | Trạng thái |
|---|---|---|---|---|
| Nút Back | Nút của trình duyệt | Nút Back / vuốt cạnh của Android, iOS | Quay lại trang trước; hết lịch sử mới thoát app | Đã làm (Android, `NativeAppBridge`) |
| Mất mạng | Trình duyệt tự báo | Màn hình trắng | Trang "Không kết nối được" | Đã làm (`offline.html`) |
| Tai thỏ, thanh trạng thái | Không ảnh hưởng | Nội dung bị che, cuộn lên đè giờ/pin | `viewport-fit=cover` (layout) + `env(safe-area-inset-*)` và dải nền che thanh trạng thái (globals.css); iOS `contentInset: 'never'`; Android dùng mặc định SystemBars của Capacitor | Đã làm (iOS simulator), Android chưa thử |
| Link ra ngoài | Mở tab mới | Mở đè lên app hoặc không mở | Capacitor mặc định mở domain khác bằng trình duyệt hệ thống; link nội bộ ở lại trong app | Mặc định, cần kiểm tra `target="_blank"` |
| Rê chuột (hover, tooltip) | Có | Không có chuột | Thông tin quan trọng phải hiện sẵn hoặc bấm mới xem; tooltip chỉ là phụ (dùng AppTooltip) | Builder e-form: đã có dòng mô tả dưới mỗi trường. Màn khác: chưa rà |
| Kéo thả | Có | Kéo thả HTML5 không chạy trên cảm ứng | Builder e-form ≤ 860px: nút "+" nổi mở modal chọn loại trường (chọn được bước và vị trí), menu ⋮ Lên / Xuống / Chuyển bước / Xoá, nút "Xem trước" mở màn phủ kín (giữ câu trả lời thử, mở đúng bước đang sửa). Máy tính giữ kéo thả 3 cột | Đã làm |
| Tải file xuống | Trình duyệt tự lưu | Bấm tải thường không có gì xảy ra | Plugin Filesystem / Share (vd tải file đính kèm trong bài nộp e-form) | Chưa làm |
| Tải file lên / chọn ảnh | Hộp chọn file | iOS tự hiện: Thư viện ảnh / Chụp ảnh / Chọn tệp. Ảnh điện thoại 2–5MB | Ô `<input type=file>` có sẵn là đủ, không cần plugin. Ảnh thu nhỏ ≤ 1600px JPEG trước khi kiểm tra dung lượng (FileInput). Quyền camera / micro trong Info.plist | Đã làm (iOS simulator: chọn từ thư viện được). Android chưa thử |
| Bàn phím | Không che nội dung | Che ô đang nhập; iOS đẩy cả trang làm dải thanh trạng thái trôi | Plugin Keyboard `resize: 'native'` + NativeAppBridge cuộn ô đang nhập lên giữa khi bàn phím mở | Đã làm (iOS) |
| Tự phóng to khi nhập | Không | iOS phóng to cả trang khi chạm ô có chữ < 16px, trang lệch phải kéo ngang | Chữ trong ô nhập 16px trên cảm ứng (token antd trong AntdProvider, `touchInputFontSize` ở styles/theme.ts) | Đã làm |
| Chọn ngày | Lịch nổi antd | Lịch nổi bật bàn phím che lịch; ô ngày gốc iOS chỉ là lịch nổi | AppInputDate trên cảm ứng mở WheelDatePicker (bảng từ đáy, cuộn cột). Kiểu khoảng ngày vẫn lịch antd, không bật bàn phím | Đã làm |
| Footer | Hiện cuối trang (máy tính); ẩn ở khổ ≤ 860px | Không cần: điều hướng bằng tab đáy | `.is-native-app .site-footer { display: none }` trong globals.css, ẩn ở mọi khổ màn hình | Đã làm |
| Hiệu ứng rê chuột | Có | iOS coi lần chạm đầu là rê chuột; nếu trang đổi (tooltip, hàng bảng đổi màu) thì cú bấm bị nuốt | AppTooltip bỏ tooltip trên cảm ứng; bảng `rowHoverable={!touch}` | Đã làm cho e-form |
| Đăng nhập | Cookie trình duyệt | Cookie riêng trong WebView; có thể dùng vân tay / Face ID | Kiểm tra token còn giữ sau khi tắt app | Chưa làm (chưa có đăng nhập thật) |
| Kéo xuống để tải lại | Trình duyệt có sẵn | Không có | Thêm nếu cần cho trang tin | Chưa làm |
| Thông báo đẩy | Không có | Có | Plugin Push Notifications + backend gửi thông báo. Cần để qua duyệt App Store | Chưa làm |
| Bảng (danh sách form, bài nộp) | Đủ rộng | Màn hình hẹp | Đổi sang dạng thẻ ở khổ điện thoại | Chưa làm |

## Quy tắc khi code

- Phân biệt app/web **chỉ qua** `isNativeApp()` / `getPlatform()` (`core/utils/helpers/platform.ts`),
  không tự kiểm tra user agent hay `window.Capacitor`.
- Hai hàm đó chỉ đúng ở phía client (trên server luôn là web). Muốn giao diện khác trong app thì
  dùng CSS theo class `.is-native-app` / `.platform-ios` / `.platform-android` trên `<html>`,
  hoặc kiểm tra trong `useEffect`, để không lệch hydrate.
- Gọi tính năng native (lưu file, camera, push...) gom vào một lớp, vd `core/services/native.ts`,
  trên web lớp đó chạy theo cách của trình duyệt. Component không import plugin Capacitor trực tiếp.
- Import plugin bằng `import()` động khi có thể, để không đưa code native vào bundle web.
- Mỗi màn hình mới: thử ở khổ điện thoại (375px) và trong app; không dựa vào hover hay kéo thả.
- Tooltip dùng `AppTooltip`, không dùng `Tooltip` antd trực tiếp; bảng có link trong hàng đặt `rowHoverable={!touch}`.
- Chọn ngày dùng `AppInputDate` (tự đổi sang bánh xe trên cảm ứng); không tự đặt DatePicker antd.
- Ô nhập antd mới (Input, Select...) đã tự lên 16px trên cảm ứng qua AntdProvider; control tự viết thì giữ chữ ≥ 16px.

## Còn phải chốt với khách

- Màn hình nào có trong app. Gợi ý: đọc tin, điền form, xem thông báo, tài khoản; builder e-form
  và trang quản trị chỉ dùng trên web.
- Domain chính thức và `appId` (vd `vn.<tên-đơn-vị>.portal`).
- Có cần thông báo đẩy, đăng nhập bằng vân tay / Face ID không.
