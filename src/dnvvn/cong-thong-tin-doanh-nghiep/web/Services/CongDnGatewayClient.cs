using System.Net.Http.Headers;
using System.Net.Http.Json;
using CongDn.Web.Models;
using Microsoft.AspNetCore.Authentication;

namespace CongDn.Web.Services;

public sealed class CongDnGatewayClient(HttpClient httpClient, IHttpContextAccessor contextAccessor)
{
    public Task<ServiceInfo> GetPublicServiceInfoAsync(CancellationToken cancellationToken) =>
        GetAsync<ServiceInfo>("api/v1/congdn/tintuc/public/ping", false, cancellationToken);

    public Task<CurrentUser> GetCurrentUserAsync(CancellationToken cancellationToken) =>
        GetAsync<CurrentUser>("api/v1/congdn/kekhai/me", true, cancellationToken);

    private async Task<T> GetAsync<T>(string path, bool authenticated, CancellationToken cancellationToken)
    {
        using HttpRequestMessage request = new(HttpMethod.Get, path);
        if (authenticated)
        {
            string? token = await contextAccessor.HttpContext!.GetTokenAsync("access_token");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        }

        using HttpResponseMessage response = await httpClient.SendAsync(request, cancellationToken);
        response.EnsureSuccessStatusCode();
        ApiEnvelope<T>? envelope = await response.Content.ReadFromJsonAsync<ApiEnvelope<T>>(cancellationToken);
        return envelope is { Success: true, Data: not null }
            ? envelope.Data
            : throw new InvalidOperationException(envelope?.Message ?? "Phản hồi API không hợp lệ.");
    }

    private sealed record ApiEnvelope<T>(bool Success, T? Data, string? Message, string? Code);
}
