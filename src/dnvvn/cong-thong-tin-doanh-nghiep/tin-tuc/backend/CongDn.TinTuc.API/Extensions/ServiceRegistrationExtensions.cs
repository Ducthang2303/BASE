using CongDn.TinTuc.API.Interfaces;
using CongDn.TinTuc.API.Services;

namespace CongDn.TinTuc.API.Extensions;

public static class ServiceRegistrationExtensions
{
    public static IServiceCollection AddDependencyInjection(this IServiceCollection services)
        => services.AddScoped<ISystemService, SystemService>();
}
