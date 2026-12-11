# Build từ thư mục gốc repo: docker build -f src/services/csdlhtx-service/Dockerfile .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Directory.Build.props src/Directory.Packages.props ./
COPY src/shared/AED.Common/AED.Common.csproj shared/AED.Common/
COPY src/shared/AED.Domain/AED.Domain.csproj shared/AED.Domain/
COPY src/shared/AED.Contracts/AED.Contracts.csproj shared/AED.Contracts/
COPY src/shared/AED.Infrastructure/AED.Infrastructure.csproj shared/AED.Infrastructure/
COPY src/services/csdlhtx-service/CsdlHtxService.Application/CsdlHtxService.Application.csproj services/csdlhtx-service/CsdlHtxService.Application/
COPY src/services/csdlhtx-service/CsdlHtxService.Infrastructure/CsdlHtxService.Infrastructure.csproj services/csdlhtx-service/CsdlHtxService.Infrastructure/
COPY src/services/csdlhtx-service/CsdlHtxService.API/CsdlHtxService.API.csproj services/csdlhtx-service/CsdlHtxService.API/
RUN dotnet restore services/csdlhtx-service/CsdlHtxService.API/CsdlHtxService.API.csproj

COPY src/shared/ shared/
COPY src/services/csdlhtx-service/ services/csdlhtx-service/
RUN dotnet publish services/csdlhtx-service/CsdlHtxService.API/CsdlHtxService.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "CsdlHtxService.API.dll"]
