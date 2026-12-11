using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace CongHtxService.Application;

public static class DependencyInjection
{
    /// <summary>Đăng ký mọi class tên kết thúc bằng "Handler" (Commands/, Queries/) và mọi validator.</summary>
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        System.Reflection.Assembly assembly = typeof(DependencyInjection).Assembly;
        foreach (Type handler in assembly.GetTypes()
                     .Where(t => t is { IsClass: true, IsAbstract: false } && t.Name.EndsWith("Handler", StringComparison.Ordinal)))
        {
            services.AddScoped(handler);
        }

        services.AddValidatorsFromAssembly(assembly);
        return services;
    }
}
