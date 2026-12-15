using CongDn.TinTuc.API.Extensions;
using netcore.Entities;

namespace CongDn.TinTuc.API;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddDependencyInjection();
        services.AddEntityServices(configuration);
        return services;
    }
}
