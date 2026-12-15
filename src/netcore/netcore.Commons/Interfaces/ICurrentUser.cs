namespace netcore.Commons.Interfaces;

/// <summary>
/// Người dùng của request hiện tại, đọc từ access token Keycloak mà service tự kiểm
/// (không tin header do gateway chèn như gdnn-dktts).
/// </summary>
public interface ICurrentUser
{
    bool IsAuthenticated { get; }

    /// <summary>Claim "sub" — id người dùng trong Keycloak.</summary>
    string? UserId { get; }

    /// <summary>Claim "preferred_username".</summary>
    string? UserName { get; }

    /// <summary>Realm role (claim "roles").</summary>
    IReadOnlyList<string> Roles { get; }

    bool IsInRole(string role);
}
