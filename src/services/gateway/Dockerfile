# Build từ thư mục gốc repo: docker build -f src/services/gateway/Dockerfile .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Directory.Build.props src/Directory.Packages.props ./
COPY src/shared/AED.Common/AED.Common.csproj shared/AED.Common/
COPY src/shared/AED.Domain/AED.Domain.csproj shared/AED.Domain/
COPY src/shared/AED.Contracts/AED.Contracts.csproj shared/AED.Contracts/
COPY src/shared/AED.Infrastructure/AED.Infrastructure.csproj shared/AED.Infrastructure/
COPY src/services/gateway/Gateway.API/Gateway.API.csproj services/gateway/Gateway.API/
RUN dotnet restore services/gateway/Gateway.API/Gateway.API.csproj

COPY src/shared/ shared/
COPY src/services/gateway/ services/gateway/
RUN dotnet publish services/gateway/Gateway.API/Gateway.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "Gateway.API.dll"]
