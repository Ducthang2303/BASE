using netcore.Commons.Models;

namespace Dnnvv.API.Constants;

/// <summary>P2 — Hệ thống quản lý và hỗ trợ doanh nghiệp nhỏ và vừa.</summary>
public static class DnnvvModule
{
    public const string ServiceName = "dnnvv-service";

    /// <summary>Schema (user Oracle) chứa bảng của phần mềm này.</summary>
    public const string Schema = DatabaseConstants.Schema;

    /// <summary>Tiền tố route công khai của API P2; web P2 gọi trực tiếp service này.</summary>
    public const string RoutePrefix = "api/v1/dnnvv";

    /// <summary>
    /// Vai trò = tác nhân của phần mềm theo YCKT 1.2.4, QLHTDNNVV 01/06/07, là realm role Keycloak "dnnvv:&lt;vai-trò&gt;".
    /// Gán ít nhất một role "dnnvv:*" cho tài khoản = cấp quyền truy cập phần mềm này (CTTDN 06);
    /// không có thì mọi endpoint cần đăng nhập trả 403. Bạn đọc không cần role: dùng endpoint public/.
    /// </summary>
    public static class Roles
    {
        public const string Prefix = "dnnvv:";

        /// <summary>Quản trị hệ thống.</summary>
        public const string QuanTri = Prefix + "quan-tri";

        /// <summary>Cán bộ đề xuất cơ quan hỗ trợ DNNVV.</summary>
        public const string CanBoDeXuat = Prefix + "can-bo-de-xuat";

        /// <summary>Cán bộ tổng hợp cơ quan hỗ trợ DNNVV.</summary>
        public const string CanBoTongHop = Prefix + "can-bo-tong-hop";

        /// <summary>Lãnh đạo cơ quan hỗ trợ DNNVV.</summary>
        public const string LanhDao = Prefix + "lanh-dao";

        /// <summary>Chuyên viên hỗ trợ DNNVV.</summary>
        public const string ChuyenVienHoTro = Prefix + "chuyen-vien-ho-tro";

        /// <summary>Lãnh đạo phòng Hỗ trợ DN, HKD (QLHTDNNVV 06).</summary>
        public const string LanhDaoPhong = Prefix + "lanh-dao-phong";

        /// <summary>Người dùng DNNVV (QLHTDNNVV 01, 07).</summary>
        public const string NguoiDungDnnvv = Prefix + "nguoi-dung-dnnvv";
    }
}
