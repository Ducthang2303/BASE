using Dnnvv.API.Interfaces;
using Dnnvv.API.Services;

namespace Dnnvv.API.Extensions;

public static class ServiceRegistrationExtensions
{
    public static IServiceCollection AddDependencyInjection(this IServiceCollection services)
        => services.AddScoped<ISystemService, SystemService>();
}
