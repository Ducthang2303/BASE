using AED.Infrastructure.Persistence;
using DnnvvService.Application;
using DnnvvService.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace DnnvvService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        => services
            .AddAedDbContext<DnnvvDbContext>(configuration, DnnvvModule.Schema)
            .AddScoped<IDnnvvDbContext>(sp => sp.GetRequiredService<DnnvvDbContext>());
}
