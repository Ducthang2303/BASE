using System.Security.Claims;
using AED.Contracts.Interfaces;
using Microsoft.AspNetCore.Http;

namespace AED.Infrastructure.Auth;

public sealed class ClaimsCurrentUser(IHttpContextAccessor accessor) : ICurrentUser
{
    private ClaimsPrincipal? User => accessor.HttpContext?.User;

    public bool IsAuthenticated => User?.Identity?.IsAuthenticated == true;

    public string? UserId => User?.FindFirstValue("sub");

    public string? UserName => User?.FindFirstValue("preferred_username");

    public IReadOnlyList<string> Roles => User?.FindAll(AuthExtensions.RoleClaim).Select(c => c.Value).ToList() ?? [];

    public bool IsInRole(string role) => User?.IsInRole(role) == true;
}
