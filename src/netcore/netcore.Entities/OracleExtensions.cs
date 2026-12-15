using Microsoft.EntityFrameworkCore;
using netcore.Commons.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace netcore.Entities;

public static class OracleExtensions
{
    public const string ConnectionStringName = "Oracle";
    public const string DefaultSchema = DatabaseConstants.Schema;

    public static void UseAedOracle(this DbContextOptionsBuilder options, string? connectionString, string schema)
        => options.UseOracle(connectionString ?? string.Empty, oracle =>
        {
            // Thấp nhất là 19c; đổi khi chốt phiên bản Oracle môi trường thật.
            oracle.UseOracleSQLCompatibility(OracleSQLCompatibility.DatabaseVersion19);
        });

    /// <summary>Đăng ký DbContext đọc ConnectionStrings:Oracle.</summary>
    public static IServiceCollection AddAedDbContext<TContext>(
        this IServiceCollection services, IConfiguration configuration, string schema)
        where TContext : DbContext
        => services.AddDbContext<TContext>(options =>
            options.UseAedOracle(configuration.GetConnectionString(ConnectionStringName), schema));

}
