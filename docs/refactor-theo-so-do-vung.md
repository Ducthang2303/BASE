# Hiệu chỉnh aed-platform theo sơ đồ vùng ngoài / vùng trong / HTX

Lập ngày 11/12/2026; cập nhật cùng ngày theo các câu trả lời lần 1 và kết quả refactor.

Tài liệu ghi ba thứ:

- sơ đồ mới khác base hiện tại ở đâu;
- những gì đã chốt, kéo theo hệ quả gì, còn gì mở;
- kế hoạch sửa theo từng file, chia thành phần làm được ngay và phần còn chờ.

## Trạng thái triển khai

Refactor cấu trúc đã được thực hiện. Cây source hiện tuân theo thứ tự **phân hệ → phần mềm → project**, không có cấp thư mục theo vùng; vùng của từng phần mềm ghi ở bảng mục 0:

```text
src/
├─ dnvvn/
│  ├─ cong-thong-tin-doanh-nghiep/        # P1: MVC, GW, tin tức Mono, kê khai Microservice, CMS tin tức
│  ├─ ung-dung-di-dong/                   # P3: React Native
│  └─ quan-ly-ho-tro-dnnvv/               # P2: React + API Mono
├─ htx/
│  ├─ cong-thong-tin-htx/                 # P4: React + API Mono
│  └─ co-so-du-lieu-htx/                  # P5: React + API Mono
└─ shared/                                # thư viện dùng chung .NET và React
```

Mọi API nghiệp vụ là **một project thực thi** tổ chức ba lớp theo mẫu `NKT.APIs/API.NghiepVu`: `Controllers → Interfaces/Services → netcore.Entities`, DTO nằm trong `Models`. Các API cùng tham chiếu `netcore.Commons`, `netcore.Entities`, `netcore.FileManager`; không triển khai `netcore.DongboHosoDvc`. Phân hệ kê khai vẫn là đơn vị triển khai độc lập nhưng không còn tách thành các project `Application/Infrastructure`. Các đường dẫn `src/services`, `src/web`, `src/frontend/apps` và `src/shared/AED.*` trong phần kế hoạch phía dưới mô tả **trạng thái nguồn trước refactor**, không phải vị trí đích. Cây đầy đủ và lệnh chạy nằm trong `README.md`.

Nguồn đối chiếu:

- Sơ đồ triển khai (ảnh gửi ngày 11/12/2026). Sơ đồ ghi "DNVVN", tài liệu này hiểu là DNNVV.
- YCKT: `docs/PL01.1.YCKT PM_He Thong TTQG PTDN_2026-12-01.docx`.
- Sheet "HTTTQGvPTDN_DS map chức năng.xlsx", tab HT.Cổng thông tin DN.
- Code hiện tại của `aed-platform` và trang tổng quan `docs/tong-quan-5-phan-mem.html`.

---

## 0. Tóm tắt

**Hình dạng đích sau khi chốt:**

| Vùng | Phần mềm | Thành phần |
| --- | --- | --- |
| Ngoài | P1 Cổng thông tin DN | Web .NET MVC (gồm trang công khai và phần doanh nghiệp kê khai) → **GW** → API phân hệ tin tức (Mono) và API cổng kê khai thông tin (Microservice) |
| Ngoài | P1, khối CMS/Tin tức | React gọi thẳng API phân hệ tin tức |
| Ngoài | P3 App di động | React Native |
| Ngoài (có thể) | P4 Cổng TT HTX | React gọi thẳng .NET API Mono |
| Trong | P2 Quản lý và hỗ trợ DNNVV | React gọi thẳng .NET API Mono |
| Trong | P5 CSDL về THT, HTX, LHHTX | React gọi thẳng .NET API Mono |
| Giữa 2 vùng | Data diode hai chiều | Dịch vụ hạ tầng có sẵn; mình chỉ viết phần nối vào |
| Chung | Keycloak (sau này đăng nhập VNeID) | Một cho tất cả |
| Chung | Một DB Oracle 19c, một schema chung, dựng sẵn (thiết kế mới dựa trên DB cũ), làm theo DB-first | Chưa rõ nằm ở vùng nào (Q0) |

**Base vẫn chỉ là khung, nên đổi bây giờ còn rẻ.**

- Mỗi service mới có `SystemController`, `GetCurrentUser` và `GetServiceInfo`.
- Chưa service nào có thư mục `Migrations`.
- Mỗi web có 4 trang mẫu.

**Câu cần trả lời trước tiên là Q0.** Diode chỉ chở dữ liệu theo lô. Nó không cho trình duyệt hay service mở kết nối HTTP hoặc kết nối DB sang vùng bên kia. Vậy mà "một Keycloak chung" và "một DB chung" cùng lúc với "P2, P5 ở vùng trong" chỉ chạy được nếu giữa hai vùng **có thêm một đường mạng khác ngoài diode**. Ba câu trả lời này đang mâu thuẫn cho tới khi hạ tầng trả lời Q0.

### Bảng trạng thái

| # | Câu hỏi | Trả lời | Trạng thái | Chặn bước (mục 5) |
| --- | --- | --- | --- | --- |
| **Q0** | Ngoài diode, giữa hai vùng còn đường mạng nào không (cho Keycloak và DB)? DB chung và Keycloak đặt ở vùng nào? | — | **Còn mở, cần trả lời trước** | C1, C2, C3 |
| Q1 | Diode chạy chiều nào, chở gì? | Hai chiều; là dịch vụ hạ tầng có sẵn | Chốt một phần: chưa có danh sách dữ liệu và giao diện kỹ thuật | C3 |
| Q2 | Đăng nhập ở vùng trong bằng gì? | Một Keycloak cho tất cả; sau này tất cả đăng nhập bằng VNeID | Đã chốt (cần xác nhận VNeID đi qua Keycloak) | C4 |
| Q3 | DB riêng từng vùng hay chung? | Oracle 19c; một schema chung; DB dựng sẵn là thiết kế mới dựa trên DB cũ; DB-first | Chốt phần lớn: chưa kiểm quy ước, chưa có tên schema, DDL và danh sách bảng ↔ phần mềm | A9, C1, C2 |
| Q4 | P1 tách thành những backend nào? | API phân hệ tin tức (Mono) và API cổng kê khai thông tin (Microservice) | Chốt một phần: chưa rõ số service kê khai, chỗ đặt QLND và giao diện cán bộ | A3, C5, C6 |
| Q5 | Web MVC gồm cả phần doanh nghiệp kê khai không? | Có | Đã chốt | A4 |
| Q6 | Mỗi vùng một GW, hay chỉ P1 có GW? | Chỉ P1 có GW, đúng như sơ đồ | Đã chốt | A1, A2, A6 |
| Q7 | Dùng lại hệ cũ `backend/` hay viết mới? | Viết mới | Đã chốt | A3 |
| Q8 | HTX ở vùng nào? P5 có vào vùng trong không? | HTX ở vùng ngoài (có thể); P5 vào vùng trong | Chốt một phần: vùng của P4 chưa chắc | C1, C3 |

**Các phương án đã loại:** mỗi vùng một GW; Keycloak riêng cho vùng trong; chạy lại hệ cũ `backend/`.

---

## 1. Đối chiếu từng ô của sơ đồ với repo

| Ô trên sơ đồ | Vùng | Hiện có trong repo | Phải đổi | Bước |
| --- | --- | --- | --- | --- |
| Phân hệ tin tức + Cổng kê khai thông tin (.NET MVC) | Ngoài | `src/frontend/apps/congdn-web` (React) | Dự án MVC mới `src/web/CongDn.Web` | A4 |
| GW | Ngoài | `src/services/gateway` (YARP, route cho cả 4 service) | Chỉ giữ route của P1 | A2 |
| API phân hệ tin tức (.NET API Mono) | Ngoài | `congdn-service` (mới là khung) | Service `congdn-tintuc-service` | A3 |
| API cổng kê khai thông tin (.NET API Microservice) | Ngoài | `congdn-service` | Trước mắt một service `congdn-kekhai-service`; tách thêm theo Q4 | A3, C5 |
| CMS/TIN TỨC: React JS FE → .NET API Mono | Ngoài | Chưa có | Đổi `congdn-web` thành `cms-web`, gọi thẳng API tin tức | A5 |
| App Mobile (React Native) | Ngoài | `src/mobile` | Bỏ phần P2. Thêm địa chỉ thứ hai để gọi thẳng P4 | A6 |
| Job đồng bộ qua Data Diode | Ngoài và trong | Chưa có | Bộ nối vào dịch vụ diode ở mỗi vùng | C3 |
| Data Diode | Giữa 2 vùng | — | Không dựng; hạ tầng có sẵn | — |
| Quản lý và hỗ trợ DNNVV (React → API Mono) | Trong | `dnnvv-service` + `dnnvv-web` | Web gọi thẳng service, không qua GW | A1, A2 |
| Cổng TT HTX (React → API Mono) | Ngoài (có thể) | `conghtx-service` + `conghtx-web` | Web gọi thẳng service | A1, A2 |
| CSDL THT/HTX/LHHTX (React → API Mono) | **Trong** | `csdlhtx-service` + `csdlhtx-web` | Web gọi thẳng service; P4 ⇄ P5 đi qua diode | A1, A2, C3 |
| *(không vẽ)* Keycloak, QLND tập trung | ? (Q0) | Realm `aed` | Giữ một realm; thêm client cho MVC | A4 |
| *(không vẽ)* DB | ? (Q0) | 1 container Oracle 23ai, 4 schema, code-first | Một schema chung, DB-first: bỏ phần migration; DDL do DBA cấp | A9, C2 |
| *(không vẽ)* Giao diện cán bộ xử lý kê khai | ? | Chưa có | Theo Q4 | C6 |

---

## 2. Quyết định và hệ quả

### Q0 (mới). Đường mạng giữa hai vùng, ngoài diode

**Vì sao đây là câu quan trọng nhất.** Theo các câu trả lời, P2 và P5 ở vùng trong vẫn dùng chung Keycloak và DB với vùng ngoài. Diode chỉ chở dữ liệu, không cho kết nối HTTP hay kết nối DB đi qua. Như vậy, nếu Keycloak đặt ở vùng ngoài thì:

- cán bộ ngồi ở vùng trong mở trang đăng nhập của Keycloak được không;
- `dnnvv-service` và `csdlhtx-service` có tải được khóa ký từ Keycloak không;
- service ở vùng này có kết nối được DB đặt ở vùng kia không.

**Hỏi hạ tầng một lần, đủ các ý:**

1. Ngoài diode, giữa hai vùng có đường qua tường lửa nào không? Nếu có thì cho những kết nối nào: trình duyệt → Keycloak, service → Keycloak, service → DB.
2. Keycloak đặt ở vùng nào?
3. DB chung đặt ở vùng nào?

**Câu trả lời quyết định nhiều việc:**

- Nếu cả hai vùng cùng đọc một DB, nhiều mục trong danh sách dữ liệu qua diode (Q1) có thể bỏ, vì dữ liệu đã nằm sẵn ở một chỗ. Khi đó cần chốt lại quy tắc: phần mềm này đọc bảng của phần mềm kia qua view hoặc quyền GRANT, hay vẫn bắt buộc đi qua diode.
- Nếu không có đường nào khác, thì "một DB chung" và "một Keycloak chung" không thực hiện được với P2 và P5. Phải quay lại Q2 và Q3.

### Q1. Data diode: hai chiều, là dịch vụ hạ tầng có sẵn

**Hệ quả.**

- Không dựng diode. Việc của mình là viết **bộ nối** ở mỗi vùng: một bên gửi dữ liệu vào dịch vụ diode, một bên nhận dữ liệu từ nó.
- Định dạng gói tin, cách gửi lại và cách chống trùng đều phụ thuộc giao diện của dịch vụ đó. Vì vậy phần thiết kế gói tin ở bản trước được **gác lại** cho tới khi có đặc tả từ hạ tầng.

**Còn mở.**

1. **Đặc tả giao diện của dịch vụ diode:**
   - truyền theo tệp, API hay hàng đợi;
   - giới hạn kích thước gói;
   - độ trễ hoặc tần suất truyền;
   - có xác nhận đã nhận hay không;
   - yêu cầu mã hóa và ký gói.
2. **Danh sách dữ liệu trao đổi.** Danh sách dưới đây được lập từ các luồng trong YCKT. BA cần xác nhận, và có thể rút gọn tùy kết quả Q0.

| Chiều | Dữ liệu | Căn cứ |
| --- | --- | --- |
| Trong → ngoài (P2 → P1, P3) | Bộ công cụ đánh giá DNNVV tiềm năng | QLHTDNNVV 01 B2–B3; UDTNTDD 03 B1–B2 |
| Trong → ngoài (P2 → P1, P3) | Kết quả đánh giá, xếp loại | QLHTDNNVV 01 B8; UDTNTDD 03 B6 |
| Trong → ngoài (P2 → P1, P3) | Chương trình hỗ trợ DNNVV | 1.2.2; UDTNTDD 02 B2 |
| Ngoài → trong (P1, P3 → P2) | Câu trả lời đánh giá của doanh nghiệp | QLHTDNNVV 01 B4.2–B5; UDTNTDD 03 B4 |
| Ngoài → trong (P1 → P2) | Đăng ký dịch vụ hỗ trợ của doanh nghiệp | 1.1.2 "Quản lý tổ chức thực hiện hỗ trợ DNNVV" |
| Ngoài → trong (P4 → P5) | Dữ liệu tổ hợp tác, HTX, liên hiệp HTX | 2.1.2; 2.2.2; sheet HTX UC 115–116 |
| Trong → ngoài (P5 → P4) | Số liệu thống kê để công bố | 2.1.2; 2.2.2 |
| Hai chiều (P1 ⇄ P2) | Xác minh người dùng với CSDL dân cư (CTTDN 06 B5–B9 ghi P2 thực hiện) | CTTDN 06; xem Q2 |

### Q2. Đăng nhập: một Keycloak, sau này VNeID

**Hệ quả.**

- Realm `aed`, cơ chế role `<phần mềm>:<vai trò>` và `AddAedAuth` đều giữ nguyên. Các role `dnnvv:*` và `csdlhtx:*` vẫn ở `deploy/keycloak/aed-realm.json`.
- Để cán bộ vùng trong đăng nhập được, cần có đường mạng tới Keycloak (Q0).

**Đề xuất cho VNeID: khai VNeID là Identity Provider trong Keycloak** (README đã ghi hướng này).

- Người dùng bấm "Đăng nhập bằng VNeID" trên trang của Keycloak.
- Keycloak vẫn phát token có claim `roles`, nên code các phần mềm không phải đổi.

**Không nên** bỏ Keycloak để các phần mềm nối thẳng với VNeID. Token của VNeID không mang role của từng phần mềm, nên cơ chế "phân quyền tài khoản vào từng phần mềm" (CTTDN 06) sẽ phải làm lại từ đầu.

**Còn mở.**

- Xác nhận "đăng nhập VNeID" nghĩa là VNeID làm Identity Provider sau Keycloak.
- Lấy thông số kết nối của C06.
- CTTDN 06 B5–B9 đang ghi P2 thực hiện việc xác minh người dùng. Đề xuất chuyển cho phân hệ QLND tập trung của P1, vì tài khoản nằm ở đó. Nếu giữ nguyên, mỗi lần xác minh phải đi qua diode hai lần.

### Q3. DB: Oracle 19c, một schema chung, dựng sẵn, DB-first

**Trả lời:**

- Oracle 19c.
- Một schema chung cho mọi phần mềm.
- DB đã dựng sẵn; đây là thiết kế mới dựa trên DB cũ.
- Code làm theo DB-first.
- Quy ước của DB chưa ai kiểm.

**Hệ quả.**

**Oracle 19c.**

- Base đã đặt `UseOracleSQLCompatibility(OracleSQLCompatibility.DatabaseVersion19)` (`src/shared/AED.Infrastructure/Persistence/OracleExtensions.cs` dòng 21), nên SQL do EF sinh ra chạy được trên 19c.
- Môi trường dev đang chạy Oracle 23ai Free (`gvenzl/oracle-free:23-slim`), vì Oracle không phát hành bản 19c miễn phí dạng XE hay Free. 23ai nhận một số cú pháp mà 19c không nhận, ví dụ kiểu `BOOLEAN` hay `IF NOT EXISTS` trong DDL. Vì vậy SQL viết tay phải chạy thử trên DB 19c của môi trường thử nghiệm trước khi phát hành.

**DB-first.** Phần code-first trong base trở thành thừa. Xóa nó đi (bước A9) để không service nào vô tình chạy DDL vào DB của DBA. Gồm:

- `MigrateDatabaseAsync` và `MigrationsHistoryTable` trong `OracleExtensions.cs`, cùng 4 lời gọi `app.MigrateDatabaseAsync<...>` trong `Program.cs` của các service;
- `src/shared/AED.Common/Helpers/DistributedMigrationLock.cs` (bảng `UD_MIGRATION_LOCK`);
- cờ `Database:AutoMigrate`;
- mục "Migration" của README và các ví dụ `dotnet ef migrations ...`.

Chưa service nào có migration nên xóa không mất gì.

**Một schema chung.**

- Năm hằng `<Svc>Module.Schema` (`DN`, `DNNVV`, `HTX`, `HTXDB`) gom thành một hằng dùng chung.
- Luật "service chỉ ghi vào schema của mình" không còn nghĩa. Thay bằng **danh sách bảng ↔ phần mềm**: mỗi bảng chỉ một service được ghi.
  - Danh sách lấy từ thiết kế DB, do DBA và BA lập, đặt trong repo. Đề xuất file `docs/so-huu-bang.md`.
  - Đề xuất cho DBA giữ luật này bằng quyền: mỗi service kết nối bằng một user ứng dụng riêng, được GRANT ghi trên bảng của mình và chỉ SELECT trên bảng nó được đọc. README đã đi theo hướng "user ứng dụng riêng, không dùng user chủ schema". Ở dev có thể dùng chung user chủ schema cho đơn giản.
- **Đọc dữ liệu của phần mềm khác.**
  - Cùng vùng: vẫn qua API của phần mềm đó, để giữ ranh giới và đổi cấu trúc bảng dễ hơn.
  - Khác vùng: nếu Q0 cho cả hai vùng kết nối tới DB, có thể đọc thẳng bảng hoặc VIEW được GRANT SELECT. Khi đó nhiều mục trong danh sách diode (Q1) bỏ được. Đây là quyết định về an ninh, cần hạ tầng và Cục chốt cùng Q0.

**Thiết kế mới dựa trên DB cũ.**

- Dữ liệu cũ phải chuyển sang DB mới. Cần biết ai làm, làm lúc nào, và trong thời gian chuyển hệ cũ còn chạy song song (vẫn ghi vào DB cũ) không. Nếu còn thì cần thêm luồng đồng bộ cũ → mới.
- Quy ước của DB mới có thể thừa hưởng từ DB cũ. Hệ cũ `backend/` là ABP: khóa `bigint`, các cột `CreationTime`, `CreatorUserId` (số), `IsDeleted`, `TenantId`. Nếu DB mới giữ kiểu này thì `AuditableEntity` của base (`NguoiTao` là chuỗi `sub` của Keycloak) sẽ không khớp. Bảng kiểm bên dưới sẽ cho biết.

**Sinh entity và môi trường dev.**

- Entity sinh từ DB bằng `dotnet ef dbcontext scaffold`, từng nhóm bảng của mỗi service, giữ nguyên tên bảng và cột do scaffold sinh ra.
  - README mục "Kế thừa schema Oracle có sẵn" đã có cách làm. Viết lại mục này thành "DB-first", áp cho mọi bảng.
- Dev không còn migration để tạo bảng. DBA xuất DDL (chỉ cấu trúc, không có dữ liệu) thành `deploy/oracle/init/02-ddl.sql`; mỗi lần DB đổi thì cập nhật file này.

**Bảng kiểm quy ước.** Kiểm trên DDL. Cột "Base đang giả định" là chỗ phải sửa nếu DB khác.

| # | Mục | Base đang giả định | DB khác thì sửa gì |
| --- | --- | --- | --- |
| 1 | Tên bảng | UPPER_SNAKE, tiền tố `DM_`/`ND_`/`UD_` (`NamingConventionHelper.ToTableName`) | Không cần sửa. Scaffold đặt tên tay và `BaseDbContext` giữ nguyên tên đặt tay. Chỉ cần biết tiền tố nào thuộc phần mềm nào |
| 2 | Tên cột | lower_snake (`ToColumnName`). Oracle phân biệt hoa thường khi tên nằm trong ngoặc kép: cột `ngay_tao` khác `NGAY_TAO` | Nếu DB dùng UPPER (rất có thể) thì bỏ quy ước lower_snake cho cột |
| 3 | Khóa chính | `Entity<TId>` nhận kiểu bất kỳ; Guid lưu `VARCHAR2(36)` | Nếu là NUMBER sinh bằng sequence, identity hay trigger thì khai `UseSequence`/`ValueGeneratedOnAdd` đúng cách DB sinh |
| 4 | Cột audit | `NgayTao`, `NguoiTao` (chuỗi `sub` của Keycloak), `NgaySua`, `NguoiSua` (`AED.Domain/Primitives/AuditableEntity.cs`) | Đổi tên và kiểu theo DB. Nếu người tạo là id số thì cần một bảng map `sub` → id |
| 5 | Xóa mềm | `IsDeleted`, `NgayXoa`, `NguoiXoa`, có bộ lọc tự động | Đổi theo cột của DB, hoặc không dùng `SoftDeleteEntity` |
| 6 | Thời gian | Lưu UTC (`DateTime.UtcNow` trong `BaseDbContext.SetAuditFields`) | Nếu DB lưu giờ VN (kiểu DATE) thì thêm `ValueConverter`, hoặc đổi luật "lưu UTC" trong CLAUDE.md |
| 7 | Kiểu đúng/sai | `bool`, provider map thành `NUMBER(1)` | 19c không có BOOLEAN. Nếu DB dùng `CHAR(1)` 'Y'/'N' thì cần converter |
| 8 | Chuỗi tiếng Việt | UTF-8 toàn bộ | Kiểm charset của DB (`AL32UTF8`) và cột dùng `VARCHAR2` hay `NVARCHAR2`. `VARCHAR2(n BYTE)` dễ tràn với tiếng Việt có dấu |
| 9 | Khóa ngoại giữa bảng của hai phần mềm | Chưa có | Ghi vào danh sách bảng ↔ phần mềm. Service không được ghi bảng của phần mềm khác thông qua quan hệ |
| 10 | Bảng danh mục dùng chung (tỉnh, ngành nghề…) | Chưa có | Chốt service nào được ghi |
| 11 | Cột chống ghi đè đồng thời | Chưa dùng (`BaseDbContext` đã bắt `DbUpdateConcurrencyException`) | Nếu DB có cột phiên bản thì khai `IsConcurrencyToken` |

**Còn mở:**

1. Tên schema thật.
2. DDL (chỉ cấu trúc) và danh sách bảng ↔ phần mềm.
3. Kết quả bảng kiểm 11 mục trên.
4. Chuyển dữ liệu cũ: ai làm, khi nào, hệ cũ có chạy song song không.
5. DB đặt ở vùng nào, vùng kia kết nối bằng đường nào (Q0).
6. Mỗi service có user ứng dụng riêng với GRANT riêng, hay dùng chung một user.
7. Quy trình đổi cấu trúc bảng: ai viết DDL, ai duyệt, dev nhận bản mới bằng cách nào.

### Q4. P1 gồm API phân hệ tin tức (Mono) và API cổng kê khai thông tin (Microservice)

**Hiểu là:** P1 chỉ có hai API, nên khối CMS/TIN TỨC trên sơ đồ dùng chính API phân hệ tin tức. CMS ghi, web MVC đọc qua GW.

**Còn mở:**

- **a.** "Microservice" của phần kê khai là mấy service, tách theo nhóm chức năng nào?
  - Đề xuất: trước mắt làm **một** service `congdn-kekhai-service`, tách thêm khi BA chốt ranh giới.
  - Tách sau chỉ tốn chép thư mục, sửa route và thêm cấu hình GW.
- **b.** Phân hệ quản lý người dùng tập trung (phần B của sheet) đặt ở đâu? Sơ đồ không vẽ.
  - Đề xuất: Keycloak giữ tài khoản. Các màn hình quản lý tài khoản (gọi Keycloak Admin API) và luồng đăng ký tài khoản doanh nghiệp (đối chiếu ĐKDN qua ESB) đặt trong `congdn-kekhai-service`.
- **c.** Giao diện cho **cán bộ** xử lý phần kê khai (phê duyệt hồ sơ DN, xử lý phản ánh, duyệt báo cáo ngành) đặt ở đâu? Q5 mới chốt phía doanh nghiệp nằm trong MVC.
  - Đề xuất: đặt trong `cms-web`, thành một back-office chung cho P1.
  - Khi đó `cms-web` gọi thẳng hai API. Cấu hình `config.json` của app này cần hai địa chỉ.

**Đề xuất phân nhóm chức năng.** Đây chỉ là đề xuất để BA xác nhận, dựa trên các nhóm của tab HT.Cổng thông tin DN:

| Nhóm trong sheet | Đề xuất đặt ở | Ghi chú |
| --- | --- | --- |
| I.1–I.4 Giới thiệu, tin bài, chuyên mục, từ khóa | API tin tức | |
| I.5 Sự kiện, doanh nghiệp tham dự | API tin tức (gồm cả đăng ký và check-in QR) | Doanh nghiệp đăng ký qua MVC |
| I.6–I.7 Bộ công cụ đánh giá, tra cứu kết quả | API kê khai | Dữ liệu gốc ở P2, đi qua diode (Q1) |
| II Trang bài viết, III Editor, IV Quản trị WCM | API tin tức | |
| V Quản trị hệ thống | V.1–V.2 → QLND (câu b); V.3 → mỗi API tự giữ | |
| VI Danh mục | Theo nơi dùng: khối sự kiện → tin tức; lĩnh vực nghiên cứu → kê khai | Hiệp hội, đối tác phát triển: chờ BA xác nhận |
| VII Báo cáo thống kê | VII.1 → kê khai; VII.2 → tin tức | |
| VIII Báo cáo ngành, phân tích thị trường | API kê khai | |
| IX Hồ sơ doanh nghiệp | API kê khai | Hồ sơ gốc ở P1 hay P2: "Cần chốt 2" trên trang tổng quan |
| X Phản ánh | API kê khai | |
| XI Tình hình xử lý TTHC | API kê khai | Đồng bộ qua LGSP, NDXP |
| XII Khung năng lực | Chưa rõ | YCKT 1.1.2 không có nhóm này |
| XIII Dashboard | Mỗi API cấp số liệu của mình | YCKT 1.1.2 không có nhóm này |
| *(chỉ YCKT có)* Tổ chức thực hiện hỗ trợ DNNVV | API kê khai | Có liên quan P2, đi qua diode |
| B. QLND tập trung | Keycloak + API kê khai | Câu b |

**Phân quyền.** Cả hai API dùng chung `Roles.Prefix = "congdn:"`, nên cơ chế chặn theo phần mềm trong `AddAedAuth` vẫn đúng. Danh sách role chia theo tác nhân:

- Biên tập viên, kiểm duyệt → tin tức.
- Doanh nghiệp, nhà cung cấp báo cáo, chuyên viên hồ sơ, quản trị → kê khai.

### Q5. Web MVC gồm cả phần doanh nghiệp kê khai

**Hệ quả:**

- **Đăng nhập OIDC phía server**, phiên lưu bằng cookie.
  - Dùng client Keycloak loại confidential `aed-congdn-mvc`. Secret đặt trong `.env`, không commit.
  - MVC gọi GW kèm access token của người dùng và tự làm mới token phía server.
- **Form nhiều bước** (nộp hồ sơ, đánh giá) có anti-forgery token cho mọi form.
- **CSP** đặt bằng middleware ASP.NET Core, cùng luật với `nginx.conf.template`:
  - script chỉ lấy từ tên miền của mình;
  - cấm inline và `eval`;
  - `frame-src` theo danh sách cho phép.

  Nếu cần script nội tuyến thì dùng nonce.
- **Nội dung bài viết từ CMS** phải lọc HTML theo whitelist trước khi render bằng `Html.Raw` (YCKT 1.1.8.2, 3.2).
- **Khi chạy nhiều instance**, khóa Data Protection phải dùng chung (Redis hoặc bảng DB). Dev chạy một instance nên để sau.
- **Luật FE** trong CLAUDE.md (gọi qua `api` của `@aed/shared`, URL trong `public/config.json`) không áp cho MVC. Cần thêm một mục luật riêng (mục 4).

### Q6. Chỉ P1 có GW

**Hệ quả 1: các lớp bảo vệ đang nằm ở GW phải chuyển vào service.** Hiện ba thứ chỉ có trong `src/services/gateway/Gateway.API/Program.cs`:

- CORS;
- rate limit theo IP;
- header bảo mật (`X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`).

Sau khi đổi, P2, P4, P5 và API tin tức (CMS gọi thẳng) đều nhận request trực tiếp từ trình duyệt. Thiếu ba thứ trên thì các service đó hở. Cách làm: đưa chúng vào `AddAedApi`/`UseAedApi` trong `src/shared/AED.Infrastructure/Hosting/HostingExtensions.cs`, rồi cho gateway gọi lại đúng các hàm đó.

Còn việc kiểm token thì service đã tự làm. Endpoint không có `[AllowAnonymous]` vẫn bị chặn dù không có GW.

**Hệ quả 2: ai gọi ai.**

| Bên gọi | Gọi tới | Qua GW? |
| --- | --- | --- |
| Web MVC (P1) | API tin tức, API kê khai | Có |
| App di động | API của P1 | Có |
| App di động | API của P4 | Không: gọi thẳng `conghtx-service` |
| `cms-web` | API tin tức (và API kê khai, nếu chọn Q4 câu c) | Không |
| `dnnvv-web`, `conghtx-web`, `csdlhtx-web` | Service của chính nó | Không |

Kéo theo:

- `apiBaseUrl` trong `public/config.json` của từng web, và biến `API_ORIGIN` của nginx, trỏ về service của chính web đó thay vì về GW.
- App di động hiện chỉ có một `apiBaseUrl` (`src/mobile/src/config.ts`), nên cần thêm địa chỉ thứ hai cho P4.

**Đối chiếu YCKT.** YCKT ghi các phần mềm trao đổi dữ liệu "qua API Gateway" (1.1.2, 1.2.2, 2.1.2, 2.2.2). Ở 1.2.2, 2.1.2, 2.2.2, cụm này đứng trong câu "Trục tích hợp, chia sẻ dữ liệu đăng ký doanh nghiệp (ESB: Kafka, API Gateway)". Vì vậy **có thể hiểu** đó là API Gateway của Trục tích hợp, là hạ tầng có sẵn giống diode, chứ không phải GW của mình.

Riêng 1.3.2 ghi app di động gọi API "qua API Gateway của Hệ thống", nên app gọi thẳng P4 vẫn lệch với câu chữ. **Cần xác nhận** cách hiểu này và ghi vào TKCS.

### Q7. Viết mới

**Hệ quả:**

- `backend/` và `front-end/` chỉ dùng để tham khảo nghiệp vụ và giao diện.
- "Tái sử dụng" trong sheet nay hiểu là dùng lại thiết kế, không dùng lại code.
- DB dựng sẵn là thiết kế mới dựa trên DB cũ (Q3), nên code mới làm trên DB mới theo DB-first, không map nguyên trạng bảng của hệ cũ.

### Q8. HTX ở vùng ngoài (có thể); P5 ở vùng trong

**Hệ quả:**

- P4 và P5 nằm ở hai vùng khác nhau, nên luồng P4 → P5 (dữ liệu HTX) và P5 → P4 (thống kê) đi qua diode. Hai luồng này đã có trong danh sách ở Q1.
- Cán bộ dùng P5 đăng nhập qua Keycloak chung, nên cũng phụ thuộc Q0 như P2.
- App di động không gọi P5, nên không bị ảnh hưởng.
- P5 cấp 06 API cho cơ quan có thẩm quyền qua LGSP, NDXP. Cần hạ tầng xác nhận vùng trong kết nối được LGSP.

**Còn mở:** vùng của P4 chưa chắc. Nếu P4 cũng vào vùng trong thì app di động mất luôn phần khóa học của P4.

---

## 3. Chỗ sơ đồ trái với YCKT

| YCKT ghi | Sau khi chốt | Hướng xử lý |
| --- | --- | --- |
| 1.3.2: app dùng API của P1, **P2**, P4 qua API Gateway | P2 ở vùng trong, app không gọi được. App gọi P4 không qua GW | Ghi vào TKCS: dữ liệu P2 mà app cần (chương trình hỗ trợ, bộ công cụ, kết quả) lấy từ bản sao ở vùng ngoài, đi qua diode. Xác nhận cách hiểu "API Gateway" (Q6) |
| 1.1.2, 1.2.2: SSO qua phân hệ QLND tập trung | Giữ được bằng một Keycloak, nếu Q0 có đường mạng | Q0 |
| CTTDN 06 B5–B9: P2 xác minh người dùng | P2 ở vùng trong, tài khoản ở Keycloak | Chuyển người thực hiện sang P1 (Q2) |
| 1.1.2: P1 có 2 phân hệ (Cổng TTDN, QLND tập trung) | Sơ đồ không vẽ QLND | Q4 câu b |
| Kênh giao tiếp: trao đổi dữ liệu qua API Gateway | Chỉ P1 có GW | Q6, cần xác nhận |
| YCKT không có khái niệm vùng hay diode | Toàn bộ mô hình triển khai dựa vào vùng | Bổ sung vào TKCS, mục "Phương án kết nối, tích hợp, chia sẻ dữ liệu" |

---

## 4. Luật trong CLAUDE.md và README phải sửa

| Luật hiện tại | Chỗ ghi | Sửa thành | Khi nào sửa |
| --- | --- | --- | --- |
| "Một service là trọn một phần mềm. Không tách service theo vai trò người dùng." | CLAUDE.md (luật 1); README dòng 7 | "Một service là trọn một phần mềm, riêng P1 gồm API tin tức và API kê khai (có thể tách thêm). Các service của P1 dùng chung tiền tố role `congdn:`. Vẫn không tách theo vai trò." | A3 |
| "Mọi lời gọi API đi qua một gateway chung." | README dòng 10; bảng phần mềm (cột "Route qua gateway") | "Chỉ P1 có GW (cho MVC và app di động). Các web khác gọi thẳng service của mình. CORS, rate limit và header bảo mật nằm trong thư viện chung, có ở mọi service." | A1, A2 |
| Endpoint công khai: "nếu thiếu một trong hai thì gateway hoặc service sẽ chặn" | CLAUDE.md (luật Route); README "Quy ước backend" | Giữ `public/` + `[AllowAnonymous]`. Sửa câu giải thích vì chỉ P1 còn GW | A2 |
| "Các phần mềm dùng chung Keycloak … và một database Oracle, mỗi phần mềm một schema" | README dòng 10; bảng phần mềm (cột Schema) | "Dùng chung Keycloak và một DB Oracle 19c, một schema chung." Bỏ cột Schema | A9 |
| "Service chỉ ghi vào schema của mình. Dữ liệu của phần mềm khác lấy qua API của nó (qua gateway)." | CLAUDE.md; README mục Dữ liệu | "Service chỉ ghi vào bảng được giao cho nó (`docs/so-huu-bang.md`). Dữ liệu của phần mềm khác lấy qua API của nó; phần mềm ở vùng khác thì qua bộ nối diode, hoặc đọc thẳng nếu Q0 cho phép." | A9 (câu chữ), C2, C3 (khi có danh sách) |
| Luật bảng cũ và migration ("map nguyên trạng bằng `ExcludeFromMigrations`", "migration ra script cho DBA") | CLAUDE.md; README "Migration", "Kế thừa schema Oracle có sẵn" | "Không dùng migration. Entity sinh bằng scaffold từ DB, giữ tên bảng và cột của DB. DDL do DBA quản lý; dev lấy DDL ở `deploy/oracle/init/`." | A9 |
| "Thời gian lưu UTC; riêng cột của bảng cũ thì giữ theo cách hệ thống cũ đang lưu." | CLAUDE.md (luật Thời gian) | Theo bảng kiểm Q3, mục 6 | C2 |
| Luật FE web (`api` của `@aed/shared`, `public/config.json`, CSP nginx) | CLAUDE.md; README "Quy ước frontend" | Giữ cho các app React. Thêm mục cho MVC: typed `HttpClient` qua GW, URL trong cấu hình, CSP bằng middleware, anti-forgery, lọc HTML trước `Html.Raw` | A4 |
| P3: "thiếu API thì thêm vào service của P1, P2 hoặc P4" | CLAUDE.md (Mobile); `src/mobile/AGENTS.md` dòng 5 | "… của P1 hoặc P4. P1 qua GW, P4 gọi thẳng. Dữ liệu P2 lấy từ bản sao ở P1." | A6 |
| "Thêm một phần mềm / service" (5 bước) | README | Bước 3 (route trên GW) chỉ áp cho P1. Thêm bước khai CORS cho service | A2 |

---

## 5. Kế hoạch

### Làm được ngay (không chờ Q0)

#### A0. Tạo mốc để quay lại

`aed-platform` chưa có git. Trước khi sửa: `git init`, rồi commit trạng thái hiện tại.

#### A1. Đưa các lớp bảo vệ của GW vào thư viện chung

- `src/shared/AED.Infrastructure/Hosting/HostingExtensions.cs`: thêm CORS (`Cors:AllowedOrigins`), rate limit theo IP (`RateLimit:*`) và header bảo mật vào `AddAedApi`/`UseAedApi`.
- `src/services/gateway/Gateway.API/Program.cs`: bỏ phần tự viết, gọi lại các hàm chung.
- `appsettings.json` của từng service: khai `Cors:AllowedOrigins` là origin web của chính nó.
- Test: `SystemEndpointsTests` kiểm có header `nosniff` và CSP, và preflight CORS từ origin hợp lệ được chấp nhận.
- Rate limit đếm theo IP kết nối. Khi service đứng sau load balancer thì phải bật ForwardedHeaders; ghi chú `ponytail:` hiện có ở gateway sẽ chuyển theo.

#### A2. GW chỉ cho P1; các web khác gọi thẳng service

- `Gateway.API/appsettings.json`: bỏ route và cluster `dnnvv`, `conghtx`, `csdlhtx`; thêm `congdn-tintuc` và `congdn-kekhai` (mỗi cái có cặp route `public/` và route thường); `Cors.AllowedOrigins` chỉ còn origin của MVC.
- `docker-compose.yml`, service `gateway`: biến `ReverseProxy__Clusters__*` trỏ tới 2 service mới.
- `src/frontend/apps/{dnnvv,conghtx,csdlhtx}-web/public/config.json`: `apiBaseUrl` = địa chỉ service của chính app (dev: `8082`, `8084`, `8085`).
- `docker-compose.yml`: tách `x-web-env` để mỗi web có `API_ORIGIN` riêng.

#### A3. Tách P1 thành hai service

- Chép `src/services/congdn-service` thành `congdn-tintuc-service` (`CongDnTinTucService.*`) và `congdn-kekhai-service` (`CongDnKeKhaiService.*`).
- Đổi namespace và tên project.
- Trong mỗi `<Svc>Module`:
  - `RoutePrefix`: `api/v1/congdn/tintuc`, `api/v1/congdn/kekhai`;
  - `Roles.Prefix = "congdn:"` (giữ nguyên);
  - chia `Roles` theo Q4: tin tức có `BienTapVien`, `KiemDuyet`, `NguoiDungSuKien`; kê khai có `QuanTri`, `NguoiDungDnnvv`, `NguoiDungKttt`, `TuVanVien` cùng các role mới nếu có.
- `Schema`: dùng hằng schema chung của A9.
- Xóa `congdn-service`.
- Cập nhật:
  - `AED.sln`;
  - Dockerfile của từng service;
  - `docker-compose.yml` (cổng dev đề xuất 8081 và 8086);
  - `deploy/keycloak/aed-realm.json` (role không đổi tên, nên realm gần như giữ nguyên).
- Test: chép `SystemEndpointsTests` và `BaseDbContextNamingTests` sang cả hai.

#### A4. Web MVC của P1: `src/web/CongDn.Web` (ASP.NET Core MVC, .NET 10)

- `src/Directory.Packages.props`: thêm `Microsoft.AspNetCore.Authentication.OpenIdConnect`.
- Đăng nhập: cookie + OIDC tới realm `aed`, client `aed-congdn-mvc`.
  - Thêm client vào `aed-realm.json`: confidential, redirect `http://localhost:5170/*`.
  - Biến `AED_CONGDN_MVC_SECRET` trong `.env.example`, để trống.
- Typed `HttpClient` gọi GW (`Gateway:BaseUrl` trong appsettings), gắn access token của người dùng.
- Middleware CSP và header bảo mật. Bật anti-forgery toàn cục.
- Trang mẫu: trang chủ công khai (gọi `api/v1/congdn/tintuc/public/...`) và trang tài khoản (gọi `api/v1/congdn/kekhai/me`).
- Dockerfile; compose (cổng 5170); `AED.sln`; test bằng `WebApplicationFactory` cho trang công khai và chuyển hướng đăng nhập.

#### A5. CMS React: đổi `congdn-web` thành `cms-web`

- Đổi tên thư mục `src/frontend/apps/congdn-web`, tên trong `package.json`, script `dev:congdn` → `dev:cms`, và `APP` trong compose.
- Cổng 5173 giữ nguyên, nên redirect URI của client `aed-web` không đổi.
- `public/config.json`: `apiBaseUrl` = API tin tức (dev `8081`). Nếu chọn Q4 câu c thì thêm địa chỉ API kê khai.
- `src/service.ts`: role của CMS. Các trang gọi `/api/v1/congdn/tintuc/...`.
- Tiêu đề app: "CMS Cổng thông tin doanh nghiệp".

#### A6. App di động

- `src/mobile/src/config.ts`: thêm `EXPO_PUBLIC_HTX_API_BASE_URL` để gọi thẳng P4. `apiBaseUrl` hiện có là GW của P1.
- `src/mobile/src/api.ts`: chọn địa chỉ theo phần mềm. Vẫn là nơi duy nhất gọi `fetch`.
- `src/mobile/App.tsx`:
  - bỏ mục `dnnvv`;
  - mục `congdn` gọi `/api/v1/congdn/kekhai/me`;
  - mục `conghtx` gọi địa chỉ P4.
- `src/mobile/.env.example`, `src/mobile/AGENTS.md` dòng 5.

#### A7. Tài liệu

- Sửa luật theo mục 4, các dòng có "Khi nào sửa" là A1–A6.
- README: bảng phần mềm (thêm cột Vùng, sửa cột route), mục "Chạy", "Dev một phần", "Kiểm tra nhanh", "Cấu trúc", bảng Đối chiếu YCKT.
- CLAUDE.md, khối "Lệnh": lệnh test đang trỏ `congdn-service`.
- `docs/error-codes.md`: chỉ khi có mã lỗi mới.

#### A8. Kiểm tra (chạy sau cùng, sau A9)

- `dotnet build AED.sln && dotnet test AED.sln`
- `cd src/frontend && npm run build && npm test`
- `cd src/mobile && npm run typecheck`
- `docker compose up -d --build`, rồi kiểm:
  - `/health` của GW liệt kê đúng 2 service P1;
  - `dnnvv-web` gọi được `dnnvv-service` trực tiếp, không bị lỗi CORS;
  - response của mọi service có `nosniff` và CSP;
  - MVC: đăng nhập, rồi trang tài khoản hiện tên người dùng.

#### A9. Bỏ code-first, gom về một schema

Bước này dựa trên câu trả lời DB-first và một schema chung (Q3).

- Xóa phần migration:
  - `MigrateDatabaseAsync` và `MigrationsHistoryTable` trong `src/shared/AED.Infrastructure/Persistence/OracleExtensions.cs`;
  - lời gọi trong 4 `Program.cs`, sau A3 là 5 file;
  - `src/shared/AED.Common/Helpers/DistributedMigrationLock.cs`;
  - cờ `Database:AutoMigrate`, nếu còn trong appsettings.
- Thay các hằng `<Svc>Module.Schema` bằng một hằng chung trong `AED.Infrastructure`. Tên tạm là `AED`, đổi khi có tên schema thật.
- `deploy/oracle/init/01-create-schemas.sh`: chỉ tạo một schema.
- `.env.example`: sửa chú thích về user.
- `docker-compose.yml`: chuỗi kết nối của mọi service dùng `User Id=AED`.
- README:
  - viết lại mục "Migration" và "Kế thừa schema Oracle có sẵn" thành mục "DB-first", gồm lệnh scaffold và cách nhận DDL;
  - bỏ cột Schema trong bảng phần mềm.
- CLAUDE.md: sửa luật "Bảng có sẵn của hệ thống cũ" và luật "Service chỉ ghi vào schema của mình", theo mục 4.
- `BaseDbContextNamingTests`: giữ, vì test kiểm tên đặt tay được giữ nguyên, mà scaffold đều đặt tên tay.

### Chờ

| Bước | Việc | Chờ |
| --- | --- | --- |
| C1 | Compose theo vùng: mạng docker `vung-ngoai` và `vung-trong`; Oracle và Keycloak nối vào mạng nào thì làm đúng theo đường mạng thật | Q0, Q3, Q8 |
| C2 | DB-first phần còn lại: đưa DDL vào `deploy/oracle/init/02-ddl.sql`; scaffold entity cho từng service; sửa `AuditableEntity`, `SoftDeleteEntity`, cách lưu thời gian, khóa chính và quy ước tên cột theo bảng kiểm Q3; lập `docs/so-huu-bang.md`; chốt luật đọc chéo giữa hai vùng | DDL, bảng kiểm, danh sách bảng ↔ phần mềm (Q3); Q0 |
| C3 | Bộ nối diode ở mỗi vùng; client service account trong Keycloak cho bộ nối; API đọc thay đổi và nhận dữ liệu ở các service nguồn và đích | Q1 (đặc tả và danh sách), Q0, Q8 |
| C4 | VNeID làm Identity Provider trong Keycloak | Thông số C06, xác nhận ở Q2 |
| C5 | Tách API kê khai thành nhiều service | Q4 câu a |
| C6 | Màn hình QLND và back-office cho cán bộ xử lý kê khai | Q4 câu b, c |

---

## 6. Những gì không đổi

- Thư viện dùng chung `src/shared/AED.*` (chỉ thêm phần ở A1), quy ước handler, `ApiResponse<T>` và mã lỗi.
- Keycloak realm `aed` và phân quyền hai lớp: tiền tố `<phần mềm>:` và vai trò trong phần mềm.
- Cấu trúc của P2, P4, P5: một web React và một API cho mỗi phần mềm.
- Stack của app di động (React Native/Expo). Refresh token vẫn chỉ lưu trong SecureStore.
