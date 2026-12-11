using System.Data.Common;
using AED.Common.Helpers;
using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace AED.Infrastructure.Persistence;

public static class OracleExtensions
{
    public const string ConnectionStringName = "Oracle";

    public static void UseAedOracle(this DbContextOptionsBuilder options, string? connectionString, string schema)
        => options.UseOracle(connectionString ?? string.Empty, oracle =>
        {
            oracle.MigrationsHistoryTable("__EFMigrationsHistory", schema);
            // Thấp nhất là 19c; đổi khi chốt phiên bản Oracle môi trường thật.
            oracle.UseOracleSQLCompatibility(OracleSQLCompatibility.DatabaseVersion19);
        });

    /// <summary>Đăng ký DbContext đọc ConnectionStrings:Oracle.</summary>
    public static IServiceCollection AddAedDbContext<TContext>(
        this IServiceCollection services, IConfiguration configuration, string schema)
        where TContext : DbContext
        => services.AddDbContext<TContext>(options =>
            options.UseAedOracle(configuration.GetConnectionString(ConnectionStringName), schema));

    /// <summary>
    /// Chạy migration lúc khởi động, có khóa để nhiều instance không migrate cùng lúc.
    /// Chỉ bật mặc định ở Development. Môi trường thử nghiệm/triển khai (và schema có sẵn của hệ thống cũ)
    /// thì user ứng dụng không có quyền DDL: sinh script bằng "dotnet ef migrations script --idempotent"
    /// để DBA duyệt và chạy. Bật lại bằng Database:AutoMigrate=true.
    /// Chưa cấu hình ConnectionStrings:Oracle thì bỏ qua (chạy thử không cần DB).
    /// </summary>
    public static async Task MigrateDatabaseAsync<TContext>(this WebApplication app, string schema)
        where TContext : DbContext
    {
        if (!app.Configuration.GetValue("Database:AutoMigrate", app.Environment.IsDevelopment()))
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(app.Configuration.GetConnectionString(ConnectionStringName)))
        {
            app.Logger.LogWarning("Chưa cấu hình ConnectionStrings:{Name} — bỏ qua migrate.", ConnectionStringName);
            return;
        }

        using IServiceScope scope = app.Services.CreateScope();
        TContext db = scope.ServiceProvider.GetRequiredService<TContext>();
        DbConnection template = db.Database.GetDbConnection();
        await DistributedMigrationLock.RunExclusiveAsync(
            connectionFactory: () => (DbConnection)((ICloneable)template).Clone(),
            action: () => db.Database.MigrateAsync(),
            schema: schema);
    }
}
