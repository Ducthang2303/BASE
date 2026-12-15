# AED Platform

Base .NET 10/React/React Native được tổ chức theo đúng thứ tự **phân hệ DNVVN/HTX → phần mềm → project**. Sơ đồ và các quyết định còn mở nằm ở [docs/refactor-theo-so-do-vung.md](docs/refactor-theo-so-do-vung.md).

## Cấu trúc source

```text
src/
├─ dnvvn/
│  ├─ cong-thong-tin-doanh-nghiep/        # P1 Cổng thông tin doanh nghiệp
│  │  ├─ web/                             # .NET MVC P1
│  │  ├─ web-tests/
│  │  ├─ gateway/Gateway.API/             # GW chỉ của P1
│  │  ├─ tin-tuc/backend/
│  │  │  └─ CongDn.TinTuc.API/            # API ba lớp
│  │  ├─ ke-khai/                         # API triển khai độc lập
│  │  │  ├─ CongDnKeKhaiService.API/      # API ba lớp
│  │  │  └─ CongDnKeKhaiService.Tests/
│  │  └─ cms-tin-tuc/web/                 # React CMS gọi thẳng API tin tức
│  ├─ ung-dung-di-dong/                   # P3 Ứng dụng di động (React Native); P1 qua GW, P4 gọi thẳng
│  └─ quan-ly-ho-tro-dnnvv/               # P2 Quản lý và hỗ trợ DNNVV
│     ├─ web/                             # React P2
│     └─ backend/
│        └─ Dnnvv.API/                    # API ba lớp
├─ htx/
│  ├─ cong-thong-tin-htx/                 # P4 Cổng thông tin quốc gia về HTX
│  │  ├─ web/                             # React P4
│  │  └─ backend/
│  │     └─ CongHtx.API/                  # API ba lớp
│  └─ co-so-du-lieu-htx/                  # P5 CSDL về THT, HTX, LHHTX
│     ├─ web/                             # React P5
│     └─ backend/
│        └─ CsdlHtx.API/                  # API ba lớp
├─ netcore/
│  ├─ netcore.Commons/                    # auth, middleware, model/response dùng chung
│  ├─ netcore.Entities/                   # Oracle DB-first, entity và ApplicationDbContext
│  └─ netcore.FileManager/                # helper xử lý file dùng chung
├─ shared/
│  └─ AED.Web.Shared/                     # package React @aed/shared
├─ frontend/                              # Dockerfile/nginx dùng chung cho React
├─ package.json                           # npm workspace của bốn React web
└─ Directory.*.props
```

Thư mục chỉ chia theo phân hệ rồi đến phần mềm, không có cấp vùng. Vùng ngoài/vùng trong là thuộc tính triển khai của từng phần mềm, ghi ở cột "Vùng" trong bảng cổng bên dưới. Chưa tạo network Docker vật lý theo vùng vì vị trí Keycloak/Oracle và đường mạng ngoài data diode vẫn chờ Q0. Không đặt project nghiệp vụ mới trở lại các thư mục tổng quát kiểu `src/services` hoặc `src/frontend/apps`.

## Quy ước backend: API ba lớp theo mẫu NKT

Mỗi backend nghiệp vụ là **một API project chạy được**, tổ chức giống `NKT.APIs/API.NghiepVu`:

```text
<Ten>.API/
├─ Constants/
├─ Controllers/                           # lớp trình bày HTTP
├─ Extensions/                            # đăng ký service và extension riêng API
├─ Filters/                               # filter riêng của API khi phát sinh
├─ Interfaces/                            # hợp đồng lớp nghiệp vụ
├─ Models/                                # request/response/DTO
├─ Services/                              # lớp nghiệp vụ
├─ Utils/                                 # helper chỉ thuộc API
├─ Properties/
├─ DependencyInjection.cs
├─ appsettings.json
└─ Program.cs
```

Luồng phụ thuộc là `Controller → Interface → Service → netcore.Entities`. Controller không chứa nghiệp vụ; model HTTP nằm trong `Models`. Mỗi API tham chiếu trực tiếp ba project `netcore.Commons`, `netcore.Entities`, `netcore.FileManager`. Không có `netcore.DongboHosoDvc`.

Phân hệ kê khai vẫn là một đơn vị triển khai độc lập theo sơ đồ, nhưng code bên trong cũng dùng cùng cấu trúc ba lớp; không còn các project `Application/Infrastructure` riêng.

Các service P1 dùng chung role prefix `congdn:` nhưng route riêng:

- tin tức: `/api/v1/congdn/tintuc`;
- kê khai: `/api/v1/congdn/kekhai`.

Chỉ P1 đi qua gateway. CMS/P2/P4/P5 gọi thẳng API tương ứng, nên CORS, rate limit và security headers nằm trong `netcore.Commons` và được bật ở mọi API.

## Dữ liệu và xác thực

- Một realm Keycloak `aed`; MVC dùng client confidential `aed-congdn-mvc`.
- Oracle 19c, DB-first, một schema chung tạm đặt là `AED`.
- Ứng dụng không chạy migration và không có quyền DDL ở môi trường thật.
- Entity được scaffold từ DB; giữ nguyên tên bảng/cột của DDL do DBA cấp.
- Mỗi bảng chỉ có một service được quyền ghi; danh sách chính thức chờ DDL và BA/DBA chốt.
- Data diode là hạ tầng có sẵn; connector chưa triển khai vì còn chờ đặc tả giao diện và Q0.

## Chạy kiểm tra

```bash
dotnet build AED.sln
dotnet test AED.sln

cd src
npm install
npm run build
npm test

cd dnvvn/ung-dung-di-dong
npm install
npm run typecheck
npx expo-doctor
```

Chạy full stack:

```bash
cp .env.example .env
docker compose up -d --build
```

Các cổng dev:

| Thành phần | Vùng | Cổng |
| --- | --- | ---: |
| MVC Cổng thông tin DN | Ngoài | 5170 |
| Gateway P1 | Ngoài | 8080 |
| API tin tức Mono | Ngoài | 8081 |
| API kê khai Microservice | Ngoài | 8086 |
| CMS tin tức | Ngoài | 5173 |
| P2 web / API Mono | Trong | 5174 / 8082 |
| P4 web / API Mono | Ngoài (chờ Q8 xác nhận) | 5175 / 8084 |
| P5 web / API Mono | Trong | 5176 / 8085 |
| Keycloak / Oracle dev | Chung, chờ Q0 | 8180 / 1521 |

## Phần chưa tự triển khai

- network compose tách vùng và vị trí Oracle/Keycloak: chờ Q0;
- DDL thật, scaffold entity và quyền ghi bảng: chờ DBA/BA;
- connector data diode và job đồng bộ: chờ đặc tả hạ tầng;
- VNeID Identity Provider: chờ thông số C06;
- tách thêm microservice kê khai/back-office: chờ quyết định Q4.
