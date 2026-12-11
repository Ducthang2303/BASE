using System.Threading.RateLimiting;
using AED.Infrastructure.Auth;
using AED.Infrastructure.Hosting;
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

    string[] allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
    builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));

    int permitLimit = builder.Configuration.GetValue("RateLimit:PermitLimit", 300);
    int windowSeconds = builder.Configuration.GetValue("RateLimit:WindowSeconds", 60);
    builder.Services.AddRateLimiter(options =>
    {
        options.OnRejected = (context, _) => new ValueTask(HostingExtensions.WriteTooManyRequestsAsync(context.HttpContext));
        // ponytail: đếm theo IP kết nối; khi đặt sau load balancer phải bật ForwardedHeaders
        // (KnownProxies) để lấy IP thật, nếu không mọi người dùng chung một hạn mức.
        options.AddPolicy("per-ip", http => RateLimitPartition.GetFixedWindowLimiter(
            http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = permitLimit,
                Window = TimeSpan.FromSeconds(windowSeconds)
            }));
    });

    WebApplication app = builder.Build();

    // Header bảo mật cho mọi response JSON đi qua gateway (CSP của trang web nằm ở nginx của từng app).
    app.Use((context, next) =>
    {
        IHeaderDictionary headers = context.Response.Headers;
        headers.XContentTypeOptions = "nosniff";
        headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
        headers["Referrer-Policy"] = "no-referrer";
        return next();
    });
    app.UseAedRequestLogging();
    app.UseCors();
    app.UseRateLimiter();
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

public partial class Program;
