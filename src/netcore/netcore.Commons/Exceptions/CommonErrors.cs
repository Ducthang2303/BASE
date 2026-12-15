namespace netcore.Commons.Exceptions;

/// <summary>
/// Mã lỗi dùng chung mọi service. Format: [MODULE]_[3 số]_[MÔ_TẢ]. Mã của từng phần mềm đặt
/// trong service đó với MODULE riêng (CONGDN_, DNNVV_, ...) và ghi vào docs/error-codes.md.
/// </summary>
public static class CommonErrors
{
    public const string Validation = "SYS_400_VALIDATION";
    public const string Unauthenticated = "SYS_401_UNAUTHENTICATED";
    public const string TokenExpired = "SYS_401_TOKEN_EXPIRED";
    public const string Forbidden = "SYS_403_FORBIDDEN";
    public const string NotFound = "SYS_404_NOT_FOUND";
    public const string Concurrency = "SYS_409_CONCURRENCY";
    public const string DuplicateKey = "SYS_409_DUPLICATE_KEY";
    public const string TooManyRequests = "SYS_429_TOO_MANY_REQUESTS";
    public const string Internal = "SYS_500_INTERNAL_ERROR";
}
