namespace netcore.Commons.Utils;

/// <summary>
/// DB lưu UTC; chỉ đổi sang giờ Việt Nam khi hiển thị hoặc khi nghiệp vụ tính theo ngày VN.
/// </summary>
public static class DateTimeHelper
{
    // IANA id chạy được cả Windows (.NET 6+ có ICU) lẫn Linux container.
    private static readonly TimeZoneInfo VietnamZone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh");

    public static DateTime NowVietnam() => TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, VietnamZone);

    public static DateTime ToVietnamTime(DateTime utc) => TimeZoneInfo.ConvertTimeFromUtc(utc, VietnamZone);

    public static DateTime ToUtc(DateTime vietnamTime) => TimeZoneInfo.ConvertTimeToUtc(vietnamTime, VietnamZone);
}
