using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using CongDnKeKhaiService.API.Constants;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;

namespace CongDnKeKhaiService.Tests;

public class ApiFactory : WebApplicationFactory<Program>
{
    private const string Issuer = "https://localhost/realms/test";
    private static readonly SymmetricSecurityKey Key = new(RandomNumberGenerator.GetBytes(32));

    // Không cần Keycloak thật: token test ký bằng khóa đối xứng, metadata cấp sẵn thay vì tải từ Authority.
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("Auth:Authority", Issuer);
        builder.ConfigureTestServices(services => services.PostConfigure<JwtBearerOptions>(
            JwtBearerDefaults.AuthenticationScheme,
            options => options.ConfigurationManager = new StaticConfigurationManager<OpenIdConnectConfiguration>(
                new OpenIdConnectConfiguration { Issuer = Issuer, SigningKeys = { Key } })));
    }

    /// <summary>Client gửi kèm access token mang các realm role cho trước, giống token Keycloak.</summary>
    public HttpClient CreateClientWithRoles(params string[] roles)
    {
        HttpClient client = CreateClient();
        string token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = Issuer,
            Audience = "aed-api",
            Claims = new Dictionary<string, object>
            {
                ["sub"] = "test-user",
                ["preferred_username"] = "test",
                ["roles"] = roles
            },
            SigningCredentials = new SigningCredentials(Key, SecurityAlgorithms.HmacSha256)
        });
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }
}

public class SystemEndpointsTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Health_KhongCanToken()
    {
        HttpResponseMessage response = await _client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Swagger_SinhDuocTaiLieu()
    {
        // WebApplicationFactory chạy môi trường Development nên Swagger bật (cấu hình ở AddAedApi).
        HttpResponseMessage response = await _client.GetAsync("/swagger/v1/swagger.json");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("\"Bearer\"", await response.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task PublicPing_KhongCanToken_TraVeTenService()
    {
        JsonElement body = await _client.GetFromJsonAsync<JsonElement>("/api/v1/congdn/kekhai/public/ping");
        Assert.True(body.GetProperty("success").GetBoolean());
        Assert.Equal(CongDnKeKhaiModule.ServiceName, body.GetProperty("data").GetProperty("service").GetString());
    }

    [Theory]
    [InlineData("/api/v1/congdn/kekhai/me")]
    [InlineData("/api/v1/congdn/kekhai/admin/ping")]
    public async Task EndpointCanDangNhap_KhongToken_Tra401TheoVoChung(string path)
    {
        HttpResponseMessage response = await _client.GetAsync(path);
        await AssertError(response, HttpStatusCode.Unauthorized, "SYS_401_UNAUTHENTICATED");
    }

    [Fact]
    public async Task TaiKhoanChuaDuocGanPhanMemNay_Tra403()
    {
        // Chỉ có vai trò của phần mềm khác: đăng nhập được nhưng chưa được cấp quyền truy cập phần mềm này.
        HttpResponseMessage response = await factory.CreateClientWithRoles("dnnvv:quan-tri").GetAsync("/api/v1/congdn/kekhai/me");
        await AssertError(response, HttpStatusCode.Forbidden, "SYS_403_FORBIDDEN");
    }

    [Fact]
    public async Task CoVaiTroCuaPhanMem_DocDuocThongTinTaiKhoan()
    {
        JsonElement body = await factory.CreateClientWithRoles(CongDnKeKhaiModule.Roles.NguoiDungDnnvv)
            .GetFromJsonAsync<JsonElement>("/api/v1/congdn/kekhai/me");
        Assert.Equal("test", body.GetProperty("data").GetProperty("userName").GetString());
    }

    [Fact]
    public async Task AdminPing_ChiQuanTriHeThong()
    {
        HttpResponseMessage member = await factory.CreateClientWithRoles(CongDnKeKhaiModule.Roles.NguoiDungDnnvv).GetAsync("/api/v1/congdn/kekhai/admin/ping");
        await AssertError(member, HttpStatusCode.Forbidden, "SYS_403_FORBIDDEN");

        HttpResponseMessage admin = await factory.CreateClientWithRoles(CongDnKeKhaiModule.Roles.QuanTri).GetAsync("/api/v1/congdn/kekhai/admin/ping");
        Assert.Equal(HttpStatusCode.OK, admin.StatusCode);
    }

    [Fact]
    public async Task Response_CoSecurityHeaders()
    {
        HttpResponseMessage response = await _client.GetAsync("/health");
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Contains("default-src 'none'", response.Headers.GetValues("Content-Security-Policy").Single());
    }

    [Fact]
    public async Task CorsPreflight_TuOriginHopLe_DuocChapNhan()
    {
        using HttpRequestMessage request = new(HttpMethod.Options, "/health");
        request.Headers.Add("Origin", "http://localhost:5170");
        request.Headers.Add("Access-Control-Request-Method", "GET");
        HttpResponseMessage response = await _client.SendAsync(request);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal("http://localhost:5170", response.Headers.GetValues("Access-Control-Allow-Origin").Single());
    }

    private static async Task AssertError(HttpResponseMessage response, HttpStatusCode status, string code)
    {
        Assert.Equal(status, response.StatusCode);
        JsonElement body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.False(body.GetProperty("success").GetBoolean());
        Assert.Equal(code, body.GetProperty("code").GetString());
    }
}
