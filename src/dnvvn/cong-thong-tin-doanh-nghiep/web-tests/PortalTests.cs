using System.Net;
using System.Text;
using System.Text.Encodings.Web;
using CongDn.Web.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace CongDn.Web.Tests;

public sealed class PortalTests : IClassFixture<CongDnWebFactory>
{
    private readonly CongDnWebFactory _factory;

    public PortalTests(CongDnWebFactory factory) => _factory = factory;

    [Fact]
    public async Task TrangCongKhai_Tra200()
    {
        HttpResponseMessage response = await _factory.CreateClient().GetAsync("/");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task TrangTaiKhoan_ChuaDangNhap_ChuyenHuongOidc()
    {
        HttpClient client = _factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });
        HttpResponseMessage response = await client.GetAsync("/Home/Account");
        Assert.Equal(HttpStatusCode.Redirect, response.StatusCode);
        Assert.Contains("/protocol/openid-connect/auth", response.Headers.Location?.ToString());
    }
}

public sealed class CongDnWebFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            services.AddAuthentication(options =>
                    options.DefaultChallengeScheme = TestChallengeHandler.AuthenticationSchemeName)
                .AddScheme<AuthenticationSchemeOptions, TestChallengeHandler>(
                    TestChallengeHandler.AuthenticationSchemeName,
                    _ => { });

            services.RemoveAll<CongDnGatewayClient>();
            services.AddTransient(serviceProvider => new CongDnGatewayClient(
                new HttpClient(new GatewayStubHandler())
                {
                    BaseAddress = new Uri("http://gateway.test")
                },
                serviceProvider.GetRequiredService<IHttpContextAccessor>()));
        });
    }

    private sealed class GatewayStubHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            const string responseBody =
                "{\"success\":true,\"data\":{\"service\":\"congdn-tintuc\",\"version\":\"test\"}}";
            HttpResponseMessage response = new(HttpStatusCode.OK)
            {
                Content = new StringContent(responseBody, Encoding.UTF8, "application/json")
            };
            return Task.FromResult(response);
        }
    }

    private sealed class TestChallengeHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder)
        : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
    {
        public const string AuthenticationSchemeName = "TestOidc";

        protected override Task<AuthenticateResult> HandleAuthenticateAsync() =>
            Task.FromResult(AuthenticateResult.NoResult());

        protected override Task HandleChallengeAsync(AuthenticationProperties properties)
        {
            Response.StatusCode = StatusCodes.Status302Found;
            Response.Headers.Location =
                "http://keycloak.test/realms/aed/protocol/openid-connect/auth?client_id=aed-congdn-mvc";
            return Task.CompletedTask;
        }
    }
}
