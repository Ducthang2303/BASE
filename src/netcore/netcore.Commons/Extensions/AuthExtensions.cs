using netcore.Commons.Exceptions;
using netcore.Commons.Interfaces;
using netcore.Commons.Web;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;

namespace netcore.Commons.Extensions;

public static class AuthExtensions
{
    /// <summary>Claim chứa realm role phẳng — do protocol mapper của client aed-web/aed-mobile trong Keycloak tạo.</summary>
    public const string RoleClaim = "roles";

    /// <summary>
    /// Kiểm access token Keycloak (cấu hình mục "Auth"). Dùng chung cho gateway và mọi service:
    /// gateway chặn sớm, service vẫn tự kiểm lại chứ không tin header do gateway chèn.
    /// Mặc định mọi endpoint cần đăng nhập; mở bằng [AllowAnonymous], phân vai trò bằng
    /// [Authorize(Roles = XModule.Roles.Y)].
    /// <paramref name="appRolePrefix"/> (vd "congdn:"): service của một phần mềm truyền vào để đòi tài khoản
    /// được gán ít nhất một vai trò của phần mềm đó — "phân quyền tài khoản vào từng phần mềm" (CTTDN 06).
    /// Gateway không truyền: chỉ kiểm token, quyền phần mềm do service quyết.
    /// </summary>
    public static IServiceCollection AddAedAuth(this IServiceCollection services, IConfiguration configuration,
        string? appRolePrefix = null)
    {
        IConfigurationSection auth = configuration.GetSection("Auth");
        string authority = auth["Authority"] is { Length: > 0 } value
            ? value
            : throw new InvalidOperationException("Thiếu cấu hình Auth:Authority (URL realm Keycloak).");

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.Authority = authority;
                // Trong docker, service gọi Keycloak qua tên nội bộ nhưng token mang issuer là URL
                // trình duyệt thấy. MetadataAddress trỏ địa chỉ nội bộ, issuer vẫn lấy từ metadata.
                if (auth["MetadataAddress"] is { Length: > 0 } metadata)
                {
                    options.MetadataAddress = metadata;
                }

                options.Audience = auth["Audience"];
                options.RequireHttpsMetadata = auth.GetValue("RequireHttpsMetadata", true);
                options.MapInboundClaims = false;
                options.TokenValidationParameters.NameClaimType = "preferred_username";
                options.TokenValidationParameters.RoleClaimType = RoleClaim;
                options.Events = new JwtBearerEvents
                {
                    OnChallenge = async context =>
                    {
                        context.HandleResponse();
                        bool expired = context.AuthenticateFailure is SecurityTokenExpiredException;
                        await ApiResponseWriter.WriteAsync(context.HttpContext, StatusCodes.Status401Unauthorized,
                            expired ? CommonErrors.TokenExpired : CommonErrors.Unauthenticated,
                            expired ? "Phiên đăng nhập đã hết hạn." : "Chưa đăng nhập hoặc token không hợp lệ.");
                    },
                    OnForbidden = context => ApiResponseWriter.WriteAsync(context.HttpContext,
                        StatusCodes.Status403Forbidden, CommonErrors.Forbidden, "Không có quyền thực hiện thao tác này.")
                };
            });

        services.AddAuthorization(options =>
        {
            AuthorizationPolicyBuilder policy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser();
            if (appRolePrefix is not null)
            {
                policy.RequireAssertion(context => context.User.FindAll(RoleClaim)
                    .Any(role => role.Value.StartsWith(appRolePrefix, StringComparison.Ordinal)));
            }

            // Default: [Authorize] không ghi role. Fallback: endpoint không có attribute nào.
            options.DefaultPolicy = options.FallbackPolicy = policy.Build();
        });

        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUser, ClaimsCurrentUser>();
        return services;
    }
}
