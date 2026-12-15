using CongHtx.API.Interfaces;
using CongHtx.API.Services;

namespace CongHtx.API.Extensions;

public static class ServiceRegistrationExtensions
{
    public static IServiceCollection AddDependencyInjection(this IServiceCollection services)
        => services.AddScoped<ISystemService, SystemService>();
}
