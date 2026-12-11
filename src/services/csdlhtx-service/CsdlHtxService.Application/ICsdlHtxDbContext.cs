namespace CsdlHtxService.Application;

/// <summary>
/// Cửa vào dữ liệu của handler; CsdlHtxDbContext (Infrastructure) hiện thực. Mỗi entity (đặt ở Domain/)
/// thêm một dòng <c>DbSet&lt;TEntity&gt; TenSoNhieu { get; }</c>. Query dùng AsNoTracking + projection.
/// </summary>
public interface ICsdlHtxDbContext
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
