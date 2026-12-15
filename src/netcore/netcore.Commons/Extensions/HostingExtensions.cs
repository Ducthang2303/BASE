using System.Text.Json;
using System.Threading.RateLimiting;
using netcore.Commons.Exceptions;
using netcore.Commons.Extensions;
using netcore.Commons.Web;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Hosting;
using Microsoft.OpenApi;
using Serilog;

namespace netcore.Commons.Extensions;

/// <summary>Phần khởi động giống nhau của gateway và 5 service, gom một chỗ thay vì chép 6 lần.</summary>
public static class HostingExtensions
{
    /// <summary>Serilog: ghi console, cấu hình thêm sink/level ở mục "Serilog" của appsettings.</summary>
    public static WebApplicationBuilder AddAedSerilog(this WebApplicationBuilder builder, string serviceName)
    {
        builder.Host.UseSerilog((context, services, logger) => logger
            .ReadFrom.Configuration(context.Configuration)
            .ReadFrom.Services(services)
            .Enrich.FromLogContext()
            .Enrich.WithProperty("Service", serviceName)
            .WriteTo.Console());
        return builder;
    }

    /// <summary>
    /// Controller + auth + FluentValidation filter + Swagger + health check cho service của một phần mềm.
    /// <paramref name="appRolePrefix"/>: tiền tố vai trò của phần mềm (XModule.Roles.Prefix), xem AddAedAuth.
    /// </summary>
    public static IServiceCollection AddAedApi(this IServiceCollection services, IConfiguration configuration,
        string appRolePrefix)
    {
        // Thông báo lỗi FluentValidation bằng tiếng Việt; tên trường hiển thị đặt bằng .WithName("Mã số thuế").
        FluentValidation.ValidatorOptions.Global.LanguageManager.Culture = new System.Globalization.CultureInfo("vi");
        services.AddControllers(options => options.Filters.Add<ValidationFilter>());
        services.Configure<ApiBehaviorOptions>(options =>
            options.InvalidModelStateResponseFactory = context => ValidationFilter.Invalid(
                context.ModelState
                    .Where(entry => entry.Value?.Errors.Count > 0)
                    .ToDictionary(
                        entry => entry.Key,
                        entry => entry.Value!.Errors.Select(error => error.ErrorMessage).ToArray())));

        services.AddAedAuth(configuration, appRolePrefix);
        services.AddHealthChecks();
        services.AddAedTrafficProtection(configuration);

        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT"
            });
            options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference("Bearer", document)] = []
            });
        });

        return services;
    }

    /// <summary>Pipeline chuẩn của một service. Swagger chỉ bật ở Development, đặt trước auth nên không cần token.</summary>
    public static WebApplication UseAedApi(this WebApplication app, string serviceName)
    {
        app.UseMiddleware<GlobalExceptionMiddleware>();

        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI();
        }

        app.UseAedTrafficProtection();
        app.UseAedRequestLogging();
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapControllers();
        app.MapAedHealth(serviceName);
        return app;
    }

    /// <summary>
    /// CORS, giới hạn tần suất theo IP và hỗ trợ proxy tin cậy. Dùng chung cho gateway và mọi API
    /// vì các web ngoài P1 gọi thẳng service của mình.
    /// </summary>
    public static IServiceCollection AddAedTrafficProtection(
        this IServiceCollection services, IConfiguration configuration)
    {
        string[] allowedOrigins = configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
        services.AddCors(options => options.AddDefaultPolicy(policy =>
        {
            if (allowedOrigins.Length > 0)
            {
                policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
            }
        }));

        int permitLimit = configuration.GetValue("RateLimit:PermitLimit", 300);
        int windowSeconds = configuration.GetValue("RateLimit:WindowSeconds", 60);
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = (context, _) =>
                new ValueTask(WriteTooManyRequestsAsync(context.HttpContext));
            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(http =>
                RateLimitPartition.GetFixedWindowLimiter(
                    http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = permitLimit,
                        Window = TimeSpan.FromSeconds(windowSeconds),
                        QueueLimit = 0,
                        AutoReplenishment = true
                    }));
        });

        services.Configure<ForwardedHeadersOptions>(options =>
        {
            options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            // Không xóa KnownNetworks/KnownProxies: chỉ proxy đã khai trong cấu hình host mới được tin cậy.
        });
        return services;
    }

    /// <summary>Pipeline bảo vệ dùng chung cho gateway và API.</summary>
    public static WebApplication UseAedTrafficProtection(this WebApplication app)
    {
        if (app.Configuration.GetValue("ForwardedHeaders:Enabled", false))
        {
            app.UseForwardedHeaders();
        }

        app.Use((context, next) =>
        {
            IHeaderDictionary headers = context.Response.Headers;
            headers.XContentTypeOptions = "nosniff";
            headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
            headers["Referrer-Policy"] = "no-referrer";
            return next();
        });
        app.UseCors();
        app.UseRateLimiter();
        return app;
    }

    /// <summary>
    /// Nhật ký hoạt động (an toàn ứng dụng cấp độ 3, YCKT 3.2): mỗi request một dòng gồm người dùng, IP,
    /// đường dẫn, kết quả, thời gian. Gom tập trung bằng sink Serilog cấu hình ở mục "Serilog".
    /// User đọc ở cuối request nên đặt trước UseAuthentication vẫn có.
    /// </summary>
    public static WebApplication UseAedRequestLogging(this WebApplication app)
    {
        app.UseSerilogRequestLogging(options =>
        {
            options.MessageTemplate = "HTTP {RequestMethod} {RequestPath} {StatusCode} {Elapsed:0} ms"
                + " user={UserName} sub={UserId} ip={ClientIp} xff={ForwardedFor}";
            options.EnrichDiagnosticContext = (diagnostic, http) =>
            {
                diagnostic.Set("UserName", http.User.Identity?.Name ?? "-");
                diagnostic.Set("UserId", http.User.FindFirst("sub")?.Value ?? "-");
                diagnostic.Set("ClientIp", http.Connection.RemoteIpAddress?.ToString() ?? "-");
                // Sau gateway, IP thật của người dùng nằm ở X-Forwarded-For (YARP tự thêm).
                diagnostic.Set("ForwardedFor", http.Request.Headers["X-Forwarded-For"].ToString() is { Length: > 0 } xff ? xff : "-");
            };
        });
        return app;
    }

    /// <summary>GET /health, không cần token. Có health check con (gateway) thì liệt kê từng cái.</summary>
    public static WebApplication MapAedHealth(this WebApplication app, string serviceName)
    {
        app.MapHealthChecks("/health", new HealthCheckOptions
        {
            ResponseWriter = (context, report) =>
            {
                context.Response.ContentType = "application/json; charset=utf-8";
                return context.Response.WriteAsync(JsonSerializer.Serialize(new
                {
                    status = report.Status.ToString().ToLowerInvariant(),
                    service = serviceName,
                    timestamp = DateTime.UtcNow.ToString("o"),
                    checks = report.Entries.ToDictionary(e => e.Key, e => e.Value.Status.ToString().ToLowerInvariant())
                }, ApiResponseWriter.JsonOptions));
            },
            ResultStatusCodes =
            {
                [HealthStatus.Healthy] = StatusCodes.Status200OK,
                [HealthStatus.Degraded] = StatusCodes.Status200OK,
                [HealthStatus.Unhealthy] = StatusCodes.Status503ServiceUnavailable
            }
        }).AllowAnonymous();
        return app;
    }

    /// <summary>Mã lỗi khi bị giới hạn tần suất — dùng ở gateway.</summary>
    public static Task WriteTooManyRequestsAsync(HttpContext context)
        => ApiResponseWriter.WriteAsync(context, StatusCodes.Status429TooManyRequests,
            CommonErrors.TooManyRequests, "Gửi quá nhiều yêu cầu, vui lòng thử lại sau.");
}
