using netcore.Commons.Models;

namespace CsdlHtx.API.Constants;

/// <summary>P5 — Cơ sở dữ liệu về tổ hợp tác, hợp tác xã, liên hiệp hợp tác xã.</summary>
public static class CsdlHtxModule
{
    public const string ServiceName = "csdlhtx-service";

    /// <summary>Schema (user Oracle) chứa bảng của phần mềm này.</summary>
    public const string Schema = DatabaseConstants.Schema;

    /// <summary>Tiền tố route công khai của API P5; web P5 gọi trực tiếp service này.</summary>
    public const string RoutePrefix = "api/v1/csdlhtx";

    /// <summary>
    /// Vai trò = tác nhân của phần mềm theo YCKT 2.3.4, CSDLHTX 01, là realm role Keycloak "csdlhtx:&lt;vai-trò&gt;".
    /// Gán ít nhất một role "csdlhtx:*" cho tài khoản = cấp quyền truy cập phần mềm này (CTTDN 06);
    /// không có thì mọi endpoint cần đăng nhập trả 403. Bạn đọc không cần role: dùng endpoint public/.
    /// </summary>
    public static class Roles
    {
        public const string Prefix = "csdlhtx:";

        /// <summary>Quản trị hệ thống.</summary>
        public const string QuanTri = Prefix + "quan-tri";

        /// <summary>Cán bộ quản lý.</summary>
        public const string CanBoQuanLy = Prefix + "can-bo-quan-ly";

        /// <summary>Chuyên viên đơn vị.</summary>
        public const string ChuyenVien = Prefix + "chuyen-vien";

        /// <summary>Lãnh đạo đơn vị.</summary>
        public const string LanhDao = Prefix + "lanh-dao";

        /// <summary>Biên tập viên (CSDLHTX 01).</summary>
        public const string BienTapVien = Prefix + "bien-tap-vien";

        /// <summary>Người dùng đơn vị tham gia sự kiện (CSDLHTX 01).</summary>
        public const string NguoiDungSuKien = Prefix + "nguoi-dung-su-kien";
    }
}
