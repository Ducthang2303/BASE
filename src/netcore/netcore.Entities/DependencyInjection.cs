using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace netcore.Entities;

public static class DependencyInjection
{
    /// <summary>Đăng ký tầng dữ liệu Oracle DB-first dùng chung, tương ứng AddEntityServices của mẫu NKT.</summary>
    public static IServiceCollection AddEntityServices(
        this IServiceCollection services,
        IConfiguration configuration)
        => services.AddAedDbContext<ApplicationDbContext>(
            configuration,
            OracleExtensions.DefaultSchema);
}
