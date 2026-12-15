namespace netcore.Commons.Models;

/// <summary>
/// Vỏ chung của mọi response: { success, data, message, code }.
/// code chỉ có khi lỗi, theo docs/error-codes.md.
/// </summary>
public record ApiResponse<T>(
    bool Success,
    T? Data,
    string Message,
    string? Code = null
)
{
    public static ApiResponse<T> Ok(T data, string message = "Thao tác thành công")
        => new(true, data, message);

    public static ApiResponse<T> Fail(string code, string message)
        => new(false, default, message, code);
}

public record ApiResponse(
    bool Success,
    string Message,
    string? Code = null
)
{
    public static ApiResponse Ok(string message = "Thao tác thành công")
        => new(true, message);

    public static ApiResponse Fail(string code, string message)
        => new(false, message, code);
}
