using netcore.Commons.Models;

namespace CongDnKeKhaiService.API.Constants;

/// <summary>P1 — API microservice cho cổng kê khai thông tin.</summary>
public static class CongDnKeKhaiModule
{
    public const string ServiceName = "congdn-kekhai-service";

    public const string Schema = DatabaseConstants.Schema;

    /// <summary>Tiền tố route; gateway chuyển /api/v1/congdn/** về service này.</summary>
    public const string RoutePrefix = "api/v1/congdn/kekhai";

    /// <summary>
    /// Vai trò = tác nhân của phần mềm theo YCKT 1.1.4, CTTDN 05/07, là realm role Keycloak "congdn:&lt;vai-trò&gt;".
    /// Gán ít nhất một role "congdn:*" cho tài khoản = cấp quyền truy cập phần mềm này (CTTDN 06);
    /// không có thì mọi endpoint cần đăng nhập trả 403. Bạn đọc không cần role: dùng endpoint public/.
    /// </summary>
    public static class Roles
    {
        public const string Prefix = "congdn:";

        /// <summary>Quản trị hệ thống.</summary>
        public const string QuanTri = Prefix + "quan-tri";

        /// <summary>Người dùng DNNVV.</summary>
        public const string NguoiDungDnnvv = Prefix + "nguoi-dung-dnnvv";

        /// <summary>Người dùng kinh tế tập thể.</summary>
        public const string NguoiDungKttt = Prefix + "nguoi-dung-kttt";

        /// <summary>Tư vấn viên (CTTDN 05).</summary>
        public const string TuVanVien = Prefix + "tu-van-vien";
    }
}
