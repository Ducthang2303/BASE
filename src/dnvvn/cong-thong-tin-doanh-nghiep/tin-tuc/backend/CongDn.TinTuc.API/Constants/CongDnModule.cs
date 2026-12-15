using netcore.Commons.Models;

namespace CongDn.TinTuc.API.Constants;

/// <summary>P1 — API mono cho phân hệ tin tức.</summary>
public static class CongDnTinTucModule
{
    public const string ServiceName = "congdn-tintuc-service";

    public const string Schema = DatabaseConstants.Schema;

    /// <summary>Tiền tố route; gateway chuyển /api/v1/congdn/** về service này.</summary>
    public const string RoutePrefix = "api/v1/congdn/tintuc";

    /// <summary>
    /// Vai trò = tác nhân của phần mềm theo YCKT 1.1.4, CTTDN 05/07, là realm role Keycloak "congdn:&lt;vai-trò&gt;".
    /// Gán ít nhất một role "congdn:*" cho tài khoản = cấp quyền truy cập phần mềm này (CTTDN 06);
    /// không có thì mọi endpoint cần đăng nhập trả 403. Bạn đọc không cần role: dùng endpoint public/.
    /// </summary>
    public static class Roles
    {
        public const string Prefix = "congdn:";

        /// <summary>Biên tập viên.</summary>
        public const string BienTapVien = Prefix + "bien-tap-vien";

        /// <summary>Kiểm duyệt nội dung (CTTDN 07).</summary>
        public const string KiemDuyet = Prefix + "kiem-duyet";

        /// <summary>Người dùng doanh nghiệp tham gia sự kiện.</summary>
        public const string NguoiDungSuKien = Prefix + "nguoi-dung-su-kien";

    }
}
