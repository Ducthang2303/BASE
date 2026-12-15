using netcore.Commons.Models;

namespace CongHtx.API.Constants;

/// <summary>P4 — Hệ thống Cổng thông tin quốc gia về hợp tác xã.</summary>
public static class CongHtxModule
{
    public const string ServiceName = "conghtx-service";

    /// <summary>Schema (user Oracle) chứa bảng của phần mềm này.</summary>
    public const string Schema = DatabaseConstants.Schema;

    /// <summary>Tiền tố route công khai của API P4; web P4 gọi trực tiếp service này.</summary>
    public const string RoutePrefix = "api/v1/conghtx";

    /// <summary>
    /// Vai trò = tác nhân của phần mềm theo YCKT 2.1.4, là realm role Keycloak "conghtx:&lt;vai-trò&gt;".
    /// Gán ít nhất một role "conghtx:*" cho tài khoản = cấp quyền truy cập phần mềm này (CTTDN 06);
    /// không có thì mọi endpoint cần đăng nhập trả 403. Bạn đọc không cần role: dùng endpoint public/.
    /// </summary>
    public static class Roles
    {
        public const string Prefix = "conghtx:";

        /// <summary>Quản trị hệ thống.</summary>
        public const string QuanTri = Prefix + "quan-tri";

        /// <summary>Lãnh đạo đơn vị.</summary>
        public const string LanhDao = Prefix + "lanh-dao";

        /// <summary>Biên tập viên.</summary>
        public const string BienTapVien = Prefix + "bien-tap-vien";

        /// <summary>Cán bộ chuyên môn kiểm duyệt.</summary>
        public const string KiemDuyet = Prefix + "kiem-duyet";

        /// <summary>Cán bộ chuyên môn xuất bản.</summary>
        public const string XuatBan = Prefix + "xuat-ban";

        /// <summary>Người đăng ký khóa học.</summary>
        public const string HocVien = Prefix + "hoc-vien";

        /// <summary>Người dùng đơn vị tham gia sự kiện.</summary>
        public const string NguoiDungSuKien = Prefix + "nguoi-dung-su-kien";
    }
}
