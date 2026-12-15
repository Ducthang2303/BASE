using CsdlHtx.API.Interfaces;
using CsdlHtx.API.Services;

namespace CsdlHtx.API.Extensions;

public static class ServiceRegistrationExtensions
{
    public static IServiceCollection AddDependencyInjection(this IServiceCollection services)
        => services.AddScoped<ISystemService, SystemService>();
}
