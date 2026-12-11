# AED Platform

Nền tảng cho Hệ thống thông tin quốc gia về phát triển doanh nghiệp. Yêu cầu kỹ thuật gốc nằm ở [docs/PL01.1.YCKT PM_He Thong TTQG PTDN_2026-12-01.docx](docs/) (gọi tắt **YCKT**). Bảng [Đối chiếu YCKT](#đối-chiếu-yckt) ở cuối ghi mục nào đã có trong base và mục nào chưa.

Repo gồm 5 phần mềm (P1–P5):

- **P1, P2, P4, P5**: mỗi phần mềm là **một backend riêng chứa trọn mọi vai trò người dùng**, cùng một web riêng.
- **P3**: ứng dụng di động React Native. P3 **không có backend và CSDL riêng**; nó dùng API của P1, P2, P4 (YCKT 1.3.2).

Mọi lời gọi API đi qua **một gateway chung**. Các phần mềm dùng chung Keycloak (SSO, quản lý người dùng tập trung) và một database Oracle, mỗi phần mềm một schema.

Cấu trúc theo dạng gdnn-dktts: thư viện dùng chung ở `src/shared`; mỗi service gồm API / Application / Infrastructure / Tests; gateway là YARP.

| | Phần mềm (tên theo YCKT) | Backend (`src/services`) | Schema | Cổng dev | Route qua gateway | Giao diện |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | Cổng thông tin doanh nghiệp (gồm phân hệ quản lý người dùng tập trung) | `congdn-service` | `DN` | 8081 | `/api/v1/congdn/**` | `src/frontend/apps/congdn-web` :5173 |
| P2 | Hệ thống quản lý và hỗ trợ doanh nghiệp nhỏ và vừa | `dnnvv-service` | `DNNVV` | 8082 | `/api/v1/dnnvv/**` | `src/frontend/apps/dnnvv-web` :5174 |
| P3 | Hệ thống ứng dụng trên nền tảng di động | — (dùng API P1, P2, P4) | — | — | — | `src/mobile` (Android, iOS) |
| P4 | Hệ thống Cổng thông tin quốc gia về hợp tác xã | `conghtx-service` | `HTX` | 8084 | `/api/v1/conghtx/**` | `src/frontend/apps/conghtx-web` :5175 |
| P5 | Cơ sở dữ liệu về tổ hợp tác, hợp tác xã, liên hiệp hợp tác xã | `csdlhtx-service` | `HTXDB` | 8085 | `/api/v1/csdlhtx/**` | `src/frontend/apps/csdlhtx-web` :5176 |
| | Gateway | `gateway` | — | 8080 | — | — |
| | Keycloak (realm `aed`) | `deploy/keycloak` | — | 8180 | — | — |

## Chạy

Cần: Docker. Để dev thêm .NET SDK 10 và Node 22.13 trở lên (khuyến nghị Node LTS mới nhất; Expo SDK 58 báo lỗi với Node 20).

```bash
cp .env.example .env          # điền 3 mật khẩu dev
docker compose up -d --build  # Oracle, Keycloak, gateway, 4 service, 4 web
```

Docker Compose v5 trên Windows có thể báo `additional privileges requested: pass "--allow=fs.read=..."` khi build. Khi đó chạy kèm biến môi trường `BUILDX_BAKE_ENTITLEMENTS_FS=0`.

Lần đầu Oracle mất khoảng 1–2 phút để tạo DB, rồi chạy `deploy/oracle/init` để tạo 4 schema. Compose chạy môi trường Development nên service tự migrate khi khởi động.

Realm import không có sẵn người dùng. Để tạo một tài khoản dev, đặt mật khẩu tùy ý cho biến `PW`:

```bash
KC="docker compose exec keycloak /opt/keycloak/bin/kcadm.sh"
$KC config credentials --server http://localhost:8080 --realm master --user admin --password "<KEYCLOAK_ADMIN_PASSWORD>"
$KC create users -r aed -s username=qt.congdn -s enabled=true -s email=qt.congdn@example.test -s emailVerified=true -s firstName=Dev -s lastName=Admin
$KC set-password -r aed --username qt.congdn --new-password "$PW"
$KC add-roles -r aed --uusername qt.congdn --rolename congdn:quan-tri   # danh sách role: deploy/keycloak/aed-realm.json
```

(Git Bash trên Windows: đặt `MSYS_NO_PATHCONV=1` trước các lệnh trên.)

Keycloak dev chạy `start-dev` không có volume: tạo lại container (`up --force-recreate`, `down`) là mất người dùng, phải tạo lại. Oracle thì ngược lại: mật khẩu schema chỉ được đặt lúc volume `oracle-data` tạo lần đầu, nên đổi `AED_DB_PASSWORD` thì phải `docker compose down -v` trước.

Kiểm tra nhanh:

- Mở <http://localhost:5173>, bấm "Tài khoản", rồi đăng nhập.
- `curl localhost:8080/health` liệt kê health của gateway và 4 service.
- `curl localhost:8080/api/v1/congdn/public/ping` không cần token.
- `/api/v1/congdn/me` không kèm token trả 401. Có token nhưng tài khoản không có role `congdn:*` thì trả 403.

Swagger của từng service (Development) có tại `http://localhost:808x/swagger`.

### Dev một phần

```bash
docker compose up -d oracle keycloak                        # chỉ hạ tầng
dotnet run --project src/services/gateway/Gateway.API
dotnet run --project src/services/congdn-service/CongDnService.API
cd src/frontend && npm install && npm run dev:congdn         # http://localhost:5173
```

`launchSettings.json` đã trỏ tới Keycloak ở `localhost:8180`. Để service dùng DB khi chạy ngoài docker, tạo `appsettings.Development.json` (đã gitignore):

```json
{ "ConnectionStrings": { "Oracle": "User Id=DN;Password=<AED_DB_PASSWORD>;Data Source=localhost:1521/FREEPDB1" } }
```

Nếu không có chuỗi kết nối, service vẫn chạy nhưng bỏ qua migrate.

### Ứng dụng di động (P3)

```bash
cd src/mobile && npm install
cp .env.example .env                 # địa chỉ gateway + Keycloak
npx expo run:android                 # hoặc run:ios (máy Mac); cần Android Studio / Xcode
```

- Đăng nhập OAuth không chạy trên Expo Go. Phải dùng development build (lệnh `run:*` ở trên, hoặc `eas build --profile development`).
- Android emulator: chạy `adb reverse tcp:8080 tcp:8080 && adb reverse tcp:8180 tcp:8180` để `localhost` trỏ về máy dev.
- Luật riêng của app nằm ở [src/mobile/AGENTS.md](src/mobile/AGENTS.md).

### Build và test

```bash
dotnet build AED.sln && dotnet test AED.sln     # mỗi service còn có <Service>.sln riêng
cd src/frontend && npm run build && npm test
cd src/mobile && npm run typecheck && npx expo-doctor
```

## Cấu trúc

```text
src/shared/
  AED.Common          helper: giờ VN, quy ước tên Oracle, khóa migration
  AED.Domain          Entity, AuditableEntity, SoftDeleteEntity, Result
  AED.Contracts       ApiResponse, PagedRequest/Response, CommonErrors, ICurrentUser
  AED.Infrastructure  auth Keycloak + quyền truy cập phần mềm, BaseDbContext, Oracle, middleware lỗi,
                      validation, Serilog + nhật ký hoạt động, health
src/services/<svc>/
  <Svc>.API             Program.cs, Controllers/
  <Svc>.Application     <Svc>Module (tên, schema, route, vai trò), I<Svc>DbContext, Domain/ (entity), Commands/, Queries/
  <Svc>.Infrastructure  Persistence/ (DbContext, Configurations/, Migrations/)
  <Svc>.Tests           test endpoint qua WebApplicationFactory (có token giả để test vai trò)
src/services/gateway    YARP: route, auth, rate limit, CORS, header bảo mật, health tổng
src/frontend/           npm workspaces (React + Vite + Tailwind), nginx.conf.template (CSP)
  packages/shared       @aed/shared: config runtime, Keycloak, api client, AppShell, QueryView
  apps/<x>-web          mỗi web một app
src/mobile/             P3: Expo (React Native), project npm riêng, không nằm trong workspace web
deploy/                 realm Keycloak (role, client aed-web, aed-mobile), script tạo schema Oracle
docs/                   YCKT, danh mục mã lỗi
```

## Quy ước backend

**Một use case là một handler.** Ghi dữ liệu đặt ở `Commands/<Tên>/` (`<Tên>Command` + `<Tên>CommandHandler`), đọc dữ liệu ở `Queries/<Tên>/` (`<Tên>Query` / DTO + `<Tên>QueryHandler`). Handler là class thường có `Handle`/`HandleAsync`, không dùng MediatR. Mọi class tên kết thúc bằng `Handler` được đăng ký tự động. Controller nhận handler qua `[FromServices]` và chỉ gọi handler.

- Handler truy cập dữ liệu qua `I<Svc>DbContext` (trong Application; DbContext ở Infrastructure hiện thực). Mỗi entity thêm một `DbSet` vào interface này. Không viết repository cho từng bảng.
- **Query** dùng `AsNoTracking()` và projection ra DTO.
- **Command** tải entity, kiểm luật, rồi `SaveChangesAsync`. Vi phạm luật nghiệp vụ trả `Result.Fail(mã lỗi)` thay vì ném exception.
- **Validation**: viết `AbstractValidator<TRequest>` trong Application. Filter chung chạy tự động và trả 400 kèm lỗi từng trường.

**Route** luôn bắt đầu bằng `<Svc>Module.RoutePrefix` (`api/v1/<svc>`). Đường dẫn `.../public/**` mở cho khách (tác nhân "Bạn đọc"): gateway cho qua không cần token, còn action phải có `[AllowAnonymous]`. Mọi route khác cần token, và **service tự kiểm token** chứ không tin header do gateway chèn.

**Phân quyền** có hai lớp. Cả hai đều dùng realm role của Keycloak, nằm trong claim `roles`.

1. **Quyền truy cập phần mềm** (CTTDN 06: "phân quyền tài khoản vào từng phần mềm"). Role có dạng `<phần mềm>:<vai trò>`, ví dụ `congdn:bien-tap-vien` hay `dnnvv:lanh-dao`. Tài khoản không có role `<svc>:*` nào thì mọi endpoint cần đăng nhập của service đó trả 403. Việc này chạy tự động, vì `AddAedApi` nhận `<Svc>Module.Roles.Prefix`.
2. **Vai trò trong phần mềm.** Viết `[Authorize(Roles = <Svc>Module.Roles.X)]` trên action. Danh sách vai trò gồm bảng tác nhân của YCKT (1.1.4, 1.2.4, 2.1.4, 2.3.4) cộng với người thực hiện trong các bảng quy trình của phần mềm đó (ví dụ "Kiểm duyệt nội dung" ở CTTDN 07). Vai trò khai báo ở hai chỗ: `<Svc>Module.Roles` và `deploy/keycloak/aed-realm.json`.

Người dùng hiện tại lấy qua `ICurrentUser`. P3 không có role riêng: app di động gọi API của P1, P2, P4 bằng chính các role ở trên.

**Response** luôn có dạng `ApiResponse<T>`: `{ success, data, message, code }`. Lỗi trả mã theo [docs/error-codes.md](docs/error-codes.md). Exception chưa bắt sẽ thành 500 `SYS_500_INTERNAL_ERROR`, còn trùng unique key trên Oracle thành 409.

**Nhật ký hoạt động**: mỗi request (ở gateway và ở service) ghi một dòng gồm người dùng, `sub`, IP, X-Forwarded-For, đường dẫn, mã kết quả và thời gian. Muốn gom tập trung thì cấu hình thêm sink trong mục `Serilog` của appsettings; không cần sửa code.

**Dữ liệu**:

- Entity đặt ở `<Svc>.Application/Domain/` và kế thừa `AuditableEntity<TId>` hoặc `SoftDeleteEntity<TId>`. Cột audit được điền tự động, và `Remove()` thành xóa mềm.
- Thời gian lưu **UTC**; đổi sang giờ VN khi hiển thị bằng `DateTimeHelper`.
- Tên bảng tự thành UPPER_SNAKE (vd. `HoSoDoanhNghiep` → `HO_SO_DOANH_NGHIEP`) và cột thành lower_snake. Đặt tên bảng rõ ràng (tiền tố `DM_`/`ND_`/`UD_`) bằng `ToTable(...)` trong `Persistence/Configurations/<Entity>Configuration.cs`.
- Guid lưu `VARCHAR2(36)`.
- Service chỉ ghi vào schema của mình. Dữ liệu của phần mềm khác lấy qua API của phần mềm đó (qua gateway).

**Migration** (ví dụ P1):

```bash
dotnet ef migrations add <Ten> --project src/services/congdn-service/CongDnService.Infrastructure \
  --startup-project src/services/congdn-service/CongDnService.API --output-dir Persistence/Migrations
```

Ở Development, service tự áp migration khi khởi động; có khóa nên nhiều instance khởi động cùng lúc vẫn an toàn. Ở môi trường thử nghiệm và triển khai, mặc định **không** tự migrate, vì user ứng dụng không nên có quyền DDL (an toàn cấp độ 3). Thay vào đó, sinh script để DBA duyệt rồi chạy:

```bash
dotnet ef migrations script --idempotent --project src/services/congdn-service/CongDnService.Infrastructure   --startup-project src/services/congdn-service/CongDnService.API -o congdn.sql
```

Muốn bật lại việc tự migrate ở một môi trường thì đặt `Database__AutoMigrate=true`.

### Kế thừa schema Oracle có sẵn

Dùng khi phần mềm mới phải đọc/ghi thẳng vào các bảng của hệ thống cũ, không chuyển dữ liệu sang schema mới.

- **Bảng cũ thì map nguyên trạng, EF không tạo hay sửa bảng đó.** Sinh entity từ DB, chỉ lấy những bảng cần:

  ```bash
  dotnet ef dbcontext scaffold "User Id=...;Data Source=..." Oracle.EntityFrameworkCore     --schema <SCHEMA_CU> --table <BANG_1> --table <BANG_2> --context-dir Scaffold --output-dir Scaffold --no-onconfiguring
  ```

  Chép từng entity vào `<Svc>.Application/Domain/` và phần cấu hình vào `Persistence/Configurations/<Entity>Configuration.cs`, giữ nguyên tên bảng và cột do scaffold sinh ra. Thêm `ExcludeFromMigrations()`:

  ```csharp
  builder.ToTable("DM_DOANH_NGHIEP", "SCHEMA_CU", t => t.ExcludeFromMigrations());
  builder.Property(x => x.MaSoThue).HasColumnName("MA_SO_THUE");
  ```

  `BaseDbContext` giữ nguyên các tên đặt tay bằng `ToTable`/`HasColumnName`; quy ước UPPER_SNAKE/lower_snake chỉ áp cho bảng mới (test `BaseDbContextNamingTests`).
- **Bảng mới** của phần mềm vẫn đặt trong schema riêng (`DN`, `DNNVV`…) và đi qua migration như bình thường. Bảng `__EFMigrationsHistory` và `UD_MIGRATION_LOCK` cũng nằm ở đó, không đụng tới schema cũ.
- **User kết nối** là user ứng dụng riêng, được GRANT trên bảng cũ, không dùng user chủ schema. Tên bảng đã kèm schema nên không cần synonym.
- **Entity map bảng cũ không kế thừa** `AuditableEntity`/`SoftDeleteEntity`, trừ khi bảng cũ có đúng các cột đó và cùng kiểu dữ liệu. Ví dụ `NguoiTao` của base là chuỗi `sub` Keycloak; nếu cột cũ lưu id kiểu NUMBER thì không khớp.
- **Thời gian**: cột DATE của hệ thống cũ thường lưu giờ Việt Nam. Nếu hệ thống cũ còn chạy song song thì không được ghi UTC vào các cột đó; phải dùng `ValueConverter` cho từng cột, chuyển UTC trong code ↔ giờ VN trong DB.
- **Khóa chính**: nếu hệ thống cũ sinh khóa bằng sequence hoặc trigger, khai báo `UseSequence`/`ValueGeneratedOnAdd` đúng theo cách đó, không để EF tự sinh.
- **Quyền ghi**: nếu một schema cũ chứa bảng của nhiều phần mềm mới, mỗi bảng chỉ giao cho **một** service được ghi. Service khác lấy dữ liệu qua API của service đó.
- **Phiên bản DB**: Oracle EF Core 10 / ODP.NET 23 cần Oracle Database **19c trở lên**. DB cũ thấp hơn thì phải nâng cấp trước.
- Khi hệ thống cũ đã ngừng hẳn, có thể cho EF quản lý luôn bảng cũ. Cách làm: bỏ `ExcludeFromMigrations`, tạo một migration "baseline" rồi đánh dấu là đã chạy, không thực thi nó.

**Phiên bản**: .NET 10 (LTS). Chưa lên .NET 11 vì Oracle.EntityFrameworkCore mới nhất (10.23.x) chỉ hỗ trợ EF Core 10. `CentralPackageTransitivePinningEnabled` đang bật, nên khi một package gián tiếp có lỗ hổng, chỉ cần khai version đã vá trong `Directory.Packages.props`.

## Quy ước frontend

- Gọi API bằng `api.get/post/put/delete` của `@aed/shared`. Hàm này gắn token, nhận `data`, và ném `ApiError` (có `status`, `code`) khi lỗi. Dữ liệu dùng `useQuery`/`useMutation` của TanStack Query; hiển thị trạng thái bằng `QueryView`.
- Trang cần đăng nhập bọc bằng `<RequireAuth>`, trang theo vai trò bằng `<RequireAuth role={ROLE_QUAN_TRI}>` (hằng số ở `src/service.ts` của app). FE chỉ ẩn/hiện; chặn thật là ở backend.
- Địa chỉ gateway và Keycloak nằm trong `public/config.json` và đọc lúc chạy. Môi trường khác chỉ cần thay file này, không phải build lại.
- **CSP** (YCKT 3.2) do nginx gửi kèm (`src/frontend/nginx.conf.template`). CSP chỉ cho chạy script từ chính tên miền, cấm script và style nội tuyến, cấm `eval`, và chỉ cho nhúng khung từ Keycloak. Vì vậy không viết `<script>` hay `<style>` nội tuyến; viết `style={{...}}` trong React thì vẫn được. Container web cần biến `API_ORIGIN` và `KEYCLOAK_ORIGIN`, khớp với `config.json`. Vite dev server không gửi CSP, nên lỗi CSP chỉ hiện khi chạy bản build (docker).
- Cổng dev của từng app cố định, vì đã khai báo trong redirect URI của Keycloak và CORS của gateway. Thêm môi trường mới thì sửa cả hai chỗ đó.

## Thêm một phần mềm / service

1. Chép một thư mục service và đổi tên.
2. Sửa `<Svc>Module` (tên, schema, route, `Roles`). Thêm các role đó vào `deploy/keycloak/aed-realm.json`.
3. Thêm route + cluster trong `gateway/Gateway.API/appsettings.json`.
4. Thêm schema trong `deploy/oracle/init`.
5. Thêm service trong `docker-compose.yml` và project vào `AED.sln`.

## Đối chiếu YCKT

Bảng chỉ liệt kê các yêu cầu ảnh hưởng tới base. Phần nghiệp vụ (quy trình CTTDN, QLHTDNNVV, UDTNTDD, CTTHTX, CSDLHTX) làm trên base này.

| Mục YCKT | Trong base | Chưa làm / ghi chú |
| --- | --- | --- |
| Tên và phạm vi 5 phần mềm (1.1.1, 1.2.1, 1.3.1, 2.1.1, 2.2.1) | Bảng trên; tiêu đề các web | |
| P3: React Native, Native UI, Android 11+/iOS 16+, không CSDL riêng, dùng API của P1, P2, P4 qua API Gateway (1.3.2, 1.3.8.7.5) | `src/mobile` (Expo SDK 58), `supportsTablet: false` (máy tính bảng chạy chế độ tương thích) | Bundle ID, tài khoản store, icon: Cục quyết định. Chưa thử trên thiết bị thật. Chỉ tiêu nghiệm thu 1.3.8.7.6 (khởi động ≤ 3 giây, crash < 1%) cần đo trên máy thật. |
| P3 chỉ lưu phiên đã mã hóa trong kho an toàn của OS (1.3.2) | Refresh token trong SecureStore (Keychain/Keystore); access token chỉ nằm trong bộ nhớ | Cache hiển thị: chưa có |
| Quản lý người dùng tập trung, SSO, đăng nhập VNeID (1.1.2, 1.3.2) | Keycloak realm `aed`: SSO giữa các web và app di động | VNeID: cấu hình Identity Provider trong Keycloak khi có thông số C06. Màn hình quản lý người dùng của P1 (gọi Keycloak Admin API): chưa làm. CTTDN 06 ghi người thực hiện là "Hệ thống quản lý và hỗ trợ DNNVV", trong khi mục 1.1.2 đặt phân hệ này trong P1; cần chốt. |
| Phân quyền tài khoản vào từng phần mềm (CTTDN 06, B10) | Role `<phần mềm>:*`; service trả 403 nếu tài khoản không có role của nó | Xác minh người dùng với CSDL quốc gia về dân cư qua LGSP/Trục tích hợp BTC (B4–B9): chưa làm |
| Tác nhân từng phần mềm (1.1.4, 1.2.4, 2.1.4, 2.3.4 và các bảng quy trình) | `<Svc>Module.Roles` + realm roles | Tác nhân hệ thống (P4 đồng bộ sang P5, P5 trả thống kê cho P4): dùng client service account của Keycloak, chưa tạo |
| An toàn ứng dụng cấp độ 3: xác thực, phân quyền, kiểm soát truy cập chức năng, nhật ký hoạt động (3.2) | JWT kiểm ở cả gateway và service; 2 lớp role; nhật ký request có người dùng và IP | Gom log tập trung (sink), lưu nhật ký dài hạn: theo hạ tầng TTDLQG. `aed-realm.json` là realm dev: client `aed-web` đang bật `directAccessGrantsEnabled` (đăng nhập bằng mật khẩu qua API) để test; môi trường thử nghiệm và triển khai phải tắt. |
| Bảo vệ dữ liệu đầu vào/đầu ra (3.2) | FluentValidation cho đầu vào; header `nosniff`, CSP `default-src 'none'` trên API | |
| CSP của Cổng (P1, P4): script chỉ từ tên miền, cấm inline/eval, khung nhúng theo danh sách (3.2) | `nginx.conf.template`; `silent-check-sso.js` tách khỏi HTML | Thêm tên miền nhúng được phép vào `frame-src` khi có danh sách |
| Lọc HTML theo whitelist khi lưu, mã hóa đầu ra; lọc CSS tùy chỉnh; thư viện script đã duyệt; iframe sandbox (1.1.8.2, 3.2) | React tự mã hóa đầu ra | Thư viện lọc HTML/CSS: thêm khi làm chức năng biên tập bài viết của P1/P4 |
| Dữ liệu nhạy cảm được mã hóa; sao lưu định kỳ (3.1) | | Chọn cột cần mã hóa (Oracle TDE hoặc mã hóa cột) và phương án sao lưu theo hạ tầng TTDLQG |
| Dữ liệu dùng chung giữa 5 phần mềm theo Phụ lục 06 (3.1) | Mỗi phần mềm một schema; lấy dữ liệu của phần mềm khác qua API | Quy tắc chất lượng và đồng bộ: theo Phụ lục 06 khi làm nghiệp vụ |
| Thời gian phản hồi trung bình < 10 giây, tối đa < 30 giây, có biểu tượng chờ (3.3) | Web: `QueryView` hiện trạng thái tải; mobile: `ActivityIndicator` | Đo tải: chưa làm |
| Công nghệ mới nhất, còn được hỗ trợ, mở (3.5, 3.7.4) | .NET 10 LTS, React 19, Vite 8, Expo SDK 58, Keycloak 26.8, Node 26 (image build), Oracle 23ai (dev) | .NET 8 hết hỗ trợ từ 11/2026 nên đã nâng lên .NET 10 |
| Nhiều hệ điều hành, scale-out/scale-up, dự phòng (3.5) | Container Linux; service không giữ trạng thái; khóa migration cho nhiều instance | Cấu hình HA trên hạ tầng TTDLQG |
| Sẵn sàng IPv6, đổi IP chỉ bằng cấu hình (3.6) | Kestrel nghe dual-stack; nginx `listen [::]:80`; mọi địa chỉ nằm trong cấu hình hoặc biến môi trường | |
| Unicode, tiếng Việt, sẵn sàng đa ngôn ngữ (3.7.1) | UTF-8 toàn bộ; thông báo lỗi tiếng Việt | Thư viện i18n: thêm khi cần ngôn ngữ thứ hai |
| Kiểm soát và lưu vết lỗi cú pháp, logic, thực thi (3.7.2) | Validation 400; `Result.Fail` cho lỗi nghiệp vụ; middleware ghi log và trả 500 | |
| Hai môi trường: triển khai và thử nghiệm (3.7.3) | Cấu hình theo môi trường: biến môi trường (BE), `config.json` (web), `EXPO_PUBLIC_*` (mobile) | Pipeline CI/CD cho 2 môi trường: chưa làm |
| Trục tích hợp ĐKDN (Kafka, API Gateway), dịch vụ dùng chung (danh mục, thông báo, lưu trữ tệp, tìm kiếm, ký số, giám sát) | API Gateway (YARP) | Kafka, lưu tệp, ký số, tìm kiếm, thông báo: thêm khi làm nghiệp vụ cần đến |
| Kết nối EMC, nhãn EMC trên Cổng (1.1.8.7.5) | | Gắn script EMC vào `congdn-web`, rồi thêm tên miền EMC vào CSP `script-src` và `connect-src` |

## Chưa làm

Ngoài các mục "chưa làm" trong bảng trên, base còn thiếu các phần sau; thêm khi có use case cần đến:

- Redis, OpenTelemetry.
- WAF phía trước gateway (TTDLQG cung cấp).
- ESLint cho FE.
