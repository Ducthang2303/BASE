using AED.Infrastructure.Persistence;
using DnnvvService.Application;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace DnnvvService.Infrastructure.Persistence;

/// <summary>
/// Cho lệnh dotnet ef: migrations add không cần DB nên dùng chuỗi giả; database update đọc
/// chuỗi thật từ biến môi trường ConnectionStrings__Oracle.
/// </summary>
public sealed class DnnvvDbContextFactory : IDesignTimeDbContextFactory<DnnvvDbContext>
{
    public DnnvvDbContext CreateDbContext(string[] args)
    {
        string connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Oracle") is { Length: > 0 } value
            ? value
            : "User Id=DNNVV;Data Source=localhost:1521/FREEPDB1";
        DbContextOptionsBuilder<DnnvvDbContext> options = new();
        options.UseAedOracle(connectionString, DnnvvModule.Schema);
        return new DnnvvDbContext(options.Options);
    }
}
