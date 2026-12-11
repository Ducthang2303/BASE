using AED.Infrastructure.Persistence;
using CongHtxService.Application;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace CongHtxService.Infrastructure.Persistence;

/// <summary>
/// Cho lệnh dotnet ef: migrations add không cần DB nên dùng chuỗi giả; database update đọc
/// chuỗi thật từ biến môi trường ConnectionStrings__Oracle.
/// </summary>
public sealed class CongHtxDbContextFactory : IDesignTimeDbContextFactory<CongHtxDbContext>
{
    public CongHtxDbContext CreateDbContext(string[] args)
    {
        string connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Oracle") is { Length: > 0 } value
            ? value
            : "User Id=HTX;Data Source=localhost:1521/FREEPDB1";
        DbContextOptionsBuilder<CongHtxDbContext> options = new();
        options.UseAedOracle(connectionString, CongHtxModule.Schema);
        return new CongHtxDbContext(options.Options);
    }
}
