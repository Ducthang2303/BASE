# Build từ thư mục gốc repo: docker build -f src/services/conghtx-service/Dockerfile .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Directory.Build.props src/Directory.Packages.props ./
COPY src/shared/AED.Common/AED.Common.csproj shared/AED.Common/
COPY src/shared/AED.Domain/AED.Domain.csproj shared/AED.Domain/
COPY src/shared/AED.Contracts/AED.Contracts.csproj shared/AED.Contracts/
COPY src/shared/AED.Infrastructure/AED.Infrastructure.csproj shared/AED.Infrastructure/
COPY src/services/conghtx-service/CongHtxService.Application/CongHtxService.Application.csproj services/conghtx-service/CongHtxService.Application/
COPY src/services/conghtx-service/CongHtxService.Infrastructure/CongHtxService.Infrastructure.csproj services/conghtx-service/CongHtxService.Infrastructure/
COPY src/services/conghtx-service/CongHtxService.API/CongHtxService.API.csproj services/conghtx-service/CongHtxService.API/
RUN dotnet restore services/conghtx-service/CongHtxService.API/CongHtxService.API.csproj

COPY src/shared/ shared/
COPY src/services/conghtx-service/ services/conghtx-service/
RUN dotnet publish services/conghtx-service/CongHtxService.API/CongHtxService.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "CongHtxService.API.dll"]
