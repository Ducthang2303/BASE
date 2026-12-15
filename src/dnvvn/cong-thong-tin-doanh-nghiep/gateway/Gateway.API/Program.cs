using netcore.Commons.Extensions;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog("gateway");

    // Route + cluster khai báo ở mục ReverseProxy. Địa chỉ service đổi theo môi trường bằng biến
    // ReverseProxy__Clusters__<cluster>__Destinations__d1__Address (xem docker-compose.yml).
    IConfigurationSection proxy = builder.Configuration.GetSection("ReverseProxy");
    builder.Services.AddReverseProxy().LoadFromConfig(proxy);

    // Route .../public/** để AuthorizationPolicy "anonymous", còn lại "default" (cần token hợp lệ).
    builder.Services.AddAedAuth(builder.Configuration);
    builder.Services.AddAedTrafficProtection(builder.Configuration);

    // /health của gateway kèm /health từng service; service hỏng → degraded, gateway vẫn trả 200.
    IHealthChecksBuilder health = builder.Services.AddHealthChecks();
    foreach (IConfigurationSection cluster in proxy.GetSection("Clusters").GetChildren())
    {
        foreach (IConfigurationSection destination in cluster.GetSection("Destinations").GetChildren())
        {
            health.AddUrlGroup(
                new Uri($"{destination["Address"]!.TrimEnd('/')}/health"),
                name: $"{cluster.Key}/{destination.Key}",
                failureStatus: HealthStatus.Degraded,
                timeout: TimeSpan.FromSeconds(3));
        }
    }

    WebApplication app = builder.Build();

    app.UseAedTrafficProtection();
    app.UseAedRequestLogging();
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapAedHealth("gateway");
    app.MapReverseProxy();

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "gateway dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}
