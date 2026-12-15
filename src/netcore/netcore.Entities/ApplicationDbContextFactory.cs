using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace netcore.Entities;

/// <summary>Factory design-time cho thao tác scaffold/kiểm tra model; dự án DB-first không tạo migration.</summary>
public sealed class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        string connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Oracle")
            ?? "User Id=AED;Password=dev-only;Data Source=localhost:1521/FREEPDB1";
        DbContextOptionsBuilder<ApplicationDbContext> options = new();
        options.UseAedOracle(connectionString, OracleExtensions.DefaultSchema);
        return new ApplicationDbContext(options.Options);
    }
}
