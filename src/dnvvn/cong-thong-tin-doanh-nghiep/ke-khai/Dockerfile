FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /repo
COPY . .
RUN dotnet publish src/dnvvn/cong-thong-tin-doanh-nghiep/ke-khai/CongDnKeKhaiService.API/CongDnKeKhaiService.API.csproj -c Release -o /app /p:UseAppHost=false
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
EXPOSE 8080
ENTRYPOINT ["dotnet", "CongDnKeKhaiService.API.dll"]
