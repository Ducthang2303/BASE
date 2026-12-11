using AED.Infrastructure.Persistence;
using CsdlHtxService.Application;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace CsdlHtxService.Infrastructure.Persistence;

/// <summary>
/// Cho lệnh dotnet ef: migrations add không cần DB nên dùng chuỗi giả; database update đọc
/// chuỗi thật từ biến môi trường ConnectionStrings__Oracle.
/// </summary>
public sealed class CsdlHtxDbContextFactory : IDesignTimeDbContextFactory<CsdlHtxDbContext>
{
    public CsdlHtxDbContext CreateDbContext(string[] args)
    {
        string connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Oracle") is { Length: > 0 } value
            ? value
            : "User Id=HTXDB;Data Source=localhost:1521/FREEPDB1";
        DbContextOptionsBuilder<CsdlHtxDbContext> options = new();
        options.UseAedOracle(connectionString, CsdlHtxModule.Schema);
        return new CsdlHtxDbContext(options.Options);
    }
}
