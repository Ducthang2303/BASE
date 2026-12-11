# Build từ thư mục gốc repo: docker build -f src/services/dnnvv-service/Dockerfile .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY src/Directory.Build.props src/Directory.Packages.props ./
COPY src/shared/AED.Common/AED.Common.csproj shared/AED.Common/
COPY src/shared/AED.Domain/AED.Domain.csproj shared/AED.Domain/
COPY src/shared/AED.Contracts/AED.Contracts.csproj shared/AED.Contracts/
COPY src/shared/AED.Infrastructure/AED.Infrastructure.csproj shared/AED.Infrastructure/
COPY src/services/dnnvv-service/DnnvvService.Application/DnnvvService.Application.csproj services/dnnvv-service/DnnvvService.Application/
COPY src/services/dnnvv-service/DnnvvService.Infrastructure/DnnvvService.Infrastructure.csproj services/dnnvv-service/DnnvvService.Infrastructure/
COPY src/services/dnnvv-service/DnnvvService.API/DnnvvService.API.csproj services/dnnvv-service/DnnvvService.API/
RUN dotnet restore services/dnnvv-service/DnnvvService.API/DnnvvService.API.csproj

COPY src/shared/ shared/
COPY src/services/dnnvv-service/ services/dnnvv-service/
RUN dotnet publish services/dnnvv-service/DnnvvService.API/DnnvvService.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "DnnvvService.API.dll"]
