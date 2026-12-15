namespace netcore.Commons.Utils;

/// <summary>
/// Nhận diện vi phạm unique constraint Oracle (ORA-00001) văng ra từ SaveChanges mà tầng
/// Application chưa kiểm trước (race condition). Dùng trong GlobalExceptionMiddleware làm lưới
/// an toàn cuối. So khớp message để tầng API không phải tham chiếu Oracle.ManagedDataAccess.
/// </summary>
public static class OracleUniqueConstraintHelper
{
    private const string DuplicateKeyErrorMarker = "ORA-00001";

    public static bool IsDuplicateKeyViolation(Exception exception, out string constraintName)
    {
        for (Exception? current = exception; current is not null; current = current.InnerException)
        {
            if (current.Message.Contains(DuplicateKeyErrorMarker, StringComparison.OrdinalIgnoreCase))
            {
                constraintName = ExtractConstraintName(current.Message);
                return true;
            }
        }

        constraintName = string.Empty;
        return false;
    }

    // Message mẫu: "ORA-00001: unique constraint (DN.UQ_TIN_BAI_SLUG) violated"
    private static string ExtractConstraintName(string message)
    {
        int openParen = message.IndexOf('(');
        int closeParen = openParen >= 0 ? message.IndexOf(')', openParen + 1) : -1;
        if (openParen < 0 || closeParen < 0)
        {
            return string.Empty;
        }

        string inside = message[(openParen + 1)..closeParen];
        int dotIndex = inside.LastIndexOf('.');
        return dotIndex >= 0 ? inside[(dotIndex + 1)..] : inside;
    }
}
