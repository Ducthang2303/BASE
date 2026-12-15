namespace CongDnKeKhaiService.API.Models;

public sealed record CurrentUserDto(string? UserId, string? UserName, IReadOnlyList<string> Roles);

public sealed record ServiceInfoDto(string Service, string Schema, DateTime ServerTimeUtc);
