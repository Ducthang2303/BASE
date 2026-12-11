using System.Text.Json;
using AED.Contracts.Errors;
using AED.Infrastructure.Auth;
using AED.Infrastructure.Web;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Hosting;
using Microsoft.OpenApi;
using Serilog;

namespace AED.Infrastructure.Hosting;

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

        app.UseAedRequestLogging();
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapControllers();
        app.MapAedHealth(serviceName);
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
