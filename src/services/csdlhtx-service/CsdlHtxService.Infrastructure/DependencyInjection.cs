using AED.Infrastructure.Persistence;
using CsdlHtxService.Application;
using CsdlHtxService.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CsdlHtxService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        => services
            .AddAedDbContext<CsdlHtxDbContext>(configuration, CsdlHtxModule.Schema)
            .AddScoped<ICsdlHtxDbContext>(sp => sp.GetRequiredService<CsdlHtxDbContext>());
}
