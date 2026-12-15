using System.Reflection;
using netcore.Commons.Utils;
using netcore.Commons.Models;
using netcore.Commons.Interfaces;
using netcore.Entities.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace netcore.Entities;

/// <summary>
/// DbContext gốc của mọi service: điền cột audit, đổi xóa thành xóa mềm, đặt tên bảng/cột
/// theo quy ước Oracle, Guid lưu VARCHAR2(36). Thời gian lưu UTC; đổi sang giờ VN khi hiển thị.
/// </summary>
public abstract class BaseDbContext(DbContextOptions options, ICurrentUser? currentUser) : DbContext(options)
{
    /// <summary>Schema dùng chung của hệ thống; quyền ghi được giới hạn theo bảng do từng phân hệ sở hữu.</summary>
    protected abstract string Schema { get; }

    public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        SetAuditFields();
        try
        {
            return await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
        }
        catch (DbUpdateConcurrencyException ex)
        {
            throw new ConcurrencyException(ex);
        }
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        SetAuditFields();
        try
        {
            return base.SaveChanges(acceptAllChangesOnSuccess);
        }
        catch (DbUpdateConcurrencyException ex)
        {
            throw new ConcurrencyException(ex);
        }
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<Guid>().HaveConversion<string>().HaveColumnType("VARCHAR2(36)");
    }

    /// <summary>
    /// Lớp con gọi base.OnModelCreating SAU khi cấu hình entity, để quy ước tên áp lên mọi tên do EF tự suy ra.
    /// Tên đặt tay bằng ToTable/HasColumnName (vd. map bảng có sẵn của hệ thống cũ) được giữ nguyên.
    /// </summary>
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema(Schema);

        foreach (IMutableEntityType entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (!IsSetByHand(((IConventionEntityType)entityType).GetTableNameConfigurationSource()))
            {
                entityType.SetTableName(NamingConventionHelper.ToTableName(entityType.GetTableName() ?? entityType.ClrType.Name));
            }

            foreach (IMutableProperty property in entityType.GetProperties())
            {
                if (!IsSetByHand(((IConventionProperty)property).GetColumnNameConfigurationSource()))
                {
                    property.SetColumnName(NamingConventionHelper.ToColumnName(property.Name));
                }
            }

            if (typeof(ISoftDeleteEntity).IsAssignableFrom(entityType.ClrType) && entityType.BaseType is null)
            {
                SoftDeleteFilterMethod.MakeGenericMethod(entityType.ClrType).Invoke(null, [modelBuilder]);
            }
        }
    }

    // Convention (vd. tên DbSet) vẫn đổi theo quy ước; Explicit/DataAnnotation là người viết đặt.
    private static bool IsSetByHand(ConfigurationSource? source)
        => source is ConfigurationSource.Explicit or ConfigurationSource.DataAnnotation;

    private static readonly MethodInfo SoftDeleteFilterMethod =
        typeof(BaseDbContext).GetMethod(nameof(SetSoftDeleteFilter), BindingFlags.NonPublic | BindingFlags.Static)!;

    private static void SetSoftDeleteFilter<T>(ModelBuilder modelBuilder) where T : class, ISoftDeleteEntity
        => modelBuilder.Entity<T>().HasQueryFilter(e => !e.IsDeleted);

    private void SetAuditFields()
    {
        string userId = currentUser?.UserId is { Length: > 0 } id ? id : "system";
        DateTime now = DateTime.UtcNow;

        foreach (Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry entry in ChangeTracker.Entries())
        {
            if (entry.Entity is ISoftDeleteEntity softDelete && entry.State == EntityState.Deleted)
            {
                entry.State = EntityState.Modified;
                softDelete.IsDeleted = true;
                softDelete.NgayXoa = now;
                softDelete.NguoiXoa = userId;
            }

            if (entry.Entity is IAuditableEntity auditable)
            {
                if (entry.State == EntityState.Added)
                {
                    auditable.NgayTao = now;
                    auditable.NguoiTao = userId;
                }
                else if (entry.State == EntityState.Modified)
                {
                    auditable.NgaySua = now;
                    auditable.NguoiSua = userId;
                }
            }
        }
    }
}
