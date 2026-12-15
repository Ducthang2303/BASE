using System.Text.RegularExpressions;

namespace netcore.Commons.Utils;

/// <summary>
/// Đổi tên C# sang quy ước Oracle: bảng SNAKE_CASE viết hoa (tiền tố nằm trong tên class:
/// UdTinBai → UD_TIN_BAI), cột snake_case viết thường (NgayTao → ngay_tao).
/// </summary>
public static class NamingConventionHelper
{
    private static readonly Regex UpperCaseLetter = new("([A-Z])", RegexOptions.Compiled);

    public static string ToTableName(string name)
    {
        if (string.IsNullOrEmpty(name) || IsAlreadyConverted(name))
        {
            return name;
        }

        return UpperCaseLetter.Replace(name, "_$1").TrimStart('_').ToUpperInvariant();
    }

    public static string ToColumnName(string propertyName)
    {
        if (string.IsNullOrEmpty(propertyName))
        {
            return propertyName;
        }

        return UpperCaseLetter.Replace(propertyName, "_$1").TrimStart('_').ToLowerInvariant();
    }

    // Tên đặt tay bằng ToTable("UD_TIN_BAI") đã đúng quy ước — đổi tiếp sẽ thành "U_D__T_I_N...".
    private static bool IsAlreadyConverted(string name) => name == name.ToUpperInvariant();
}
