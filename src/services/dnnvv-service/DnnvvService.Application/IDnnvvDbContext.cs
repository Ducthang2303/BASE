namespace DnnvvService.Application;

/// <summary>
/// Cửa vào dữ liệu của handler; DnnvvDbContext (Infrastructure) hiện thực. Mỗi entity (đặt ở Domain/)
/// thêm một dòng <c>DbSet&lt;TEntity&gt; TenSoNhieu { get; }</c>. Query dùng AsNoTracking + projection.
/// </summary>
public interface IDnnvvDbContext
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
