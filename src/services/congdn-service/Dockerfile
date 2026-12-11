# Build từ thư mục gốc repo: docker build -f src/services/congdn-service/Dockerfile .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Directory.Build.props src/Directory.Packages.props ./
COPY src/shared/AED.Common/AED.Common.csproj shared/AED.Common/
COPY src/shared/AED.Domain/AED.Domain.csproj shared/AED.Domain/
COPY src/shared/AED.Contracts/AED.Contracts.csproj shared/AED.Contracts/
COPY src/shared/AED.Infrastructure/AED.Infrastructure.csproj shared/AED.Infrastructure/
COPY src/services/congdn-service/CongDnService.Application/CongDnService.Application.csproj services/congdn-service/CongDnService.Application/
COPY src/services/congdn-service/CongDnService.Infrastructure/CongDnService.Infrastructure.csproj services/congdn-service/CongDnService.Infrastructure/
COPY src/services/congdn-service/CongDnService.API/CongDnService.API.csproj services/congdn-service/CongDnService.API/
RUN dotnet restore services/congdn-service/CongDnService.API/CongDnService.API.csproj

COPY src/shared/ shared/
COPY src/services/congdn-service/ services/congdn-service/
RUN dotnet publish services/congdn-service/CongDnService.API/CongDnService.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "CongDnService.API.dll"]
