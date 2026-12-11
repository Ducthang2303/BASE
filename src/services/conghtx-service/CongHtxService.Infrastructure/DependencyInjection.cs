using AED.Infrastructure.Persistence;
using CongHtxService.Application;
using CongHtxService.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CongHtxService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        => services
            .AddAedDbContext<CongHtxDbContext>(configuration, CongHtxModule.Schema)
            .AddScoped<ICongHtxDbContext>(sp => sp.GetRequiredService<CongHtxDbContext>());
}
