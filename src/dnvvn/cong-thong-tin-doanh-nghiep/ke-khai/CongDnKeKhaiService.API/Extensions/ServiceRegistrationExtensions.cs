using CongDnKeKhaiService.API.Interfaces;
using CongDnKeKhaiService.API.Services;

namespace CongDnKeKhaiService.API.Extensions;

public static class ServiceRegistrationExtensions
{
    public static IServiceCollection AddDependencyInjection(this IServiceCollection services)
        => services.AddScoped<ISystemService, SystemService>();
}
