using AED.Infrastructure.Persistence;
using CongDnService.Application;
using CongDnService.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CongDnService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        => services
            .AddAedDbContext<CongDnDbContext>(configuration, CongDnModule.Schema)
            .AddScoped<ICongDnDbContext>(sp => sp.GetRequiredService<CongDnDbContext>());
}
