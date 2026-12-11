namespace CongHtxService.Application.Queries.GetCurrentUser;

public record CurrentUserDto(string? UserId, string? UserName, IReadOnlyList<string> Roles);
