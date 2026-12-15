using Microsoft.EntityFrameworkCore;
using netcore.Commons.Interfaces;
using netcore.Commons.Models;

namespace netcore.Entities;

/// <summary>
/// DbContext dùng chung cho schema AED. Các entity DB-first sẽ được scaffold vào project này
/// và quyền ghi bảng vẫn được giới hạn theo từng API nghiệp vụ.
/// </summary>
public partial class ApplicationDbContext(
    DbContextOptions<ApplicationDbContext> options,
    ICurrentUser? currentUser = null) : BaseDbContext(options, currentUser)
{
    protected override string Schema => DatabaseConstants.Schema;
}
