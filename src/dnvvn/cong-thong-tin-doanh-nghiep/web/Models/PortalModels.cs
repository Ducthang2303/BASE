namespace CongDn.Web.Models;

public sealed record HomeViewModel(string ApiStatus);

public sealed record ServiceInfo(string Service, string Schema, DateTime ServerTimeUtc);

public sealed record CurrentUser(string? UserId, string? UserName, IReadOnlyList<string> Roles);
