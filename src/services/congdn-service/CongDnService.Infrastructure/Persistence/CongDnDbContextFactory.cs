using AED.Infrastructure.Persistence;
using CongDnService.Application;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace CongDnService.Infrastructure.Persistence;

/// <summary>
/// Cho lệnh dotnet ef: migrations add không cần DB nên dùng chuỗi giả; database update đọc
/// chuỗi thật từ biến môi trường ConnectionStrings__Oracle.
/// </summary>
public sealed class CongDnDbContextFactory : IDesignTimeDbContextFactory<CongDnDbContext>
{
    public CongDnDbContext CreateDbContext(string[] args)
    {
        string connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Oracle") is { Length: > 0 } value
            ? value
            : "User Id=DN;Data Source=localhost:1521/FREEPDB1";
        DbContextOptionsBuilder<CongDnDbContext> options = new();
        options.UseAedOracle(connectionString, CongDnModule.Schema);
        return new CongDnDbContext(options.Options);
    }
}
