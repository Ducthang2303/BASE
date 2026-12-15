namespace netcore.Entities.Entities;

/// <summary>
/// Xóa mềm: BaseDbContext đổi Remove() thành cập nhật is_deleted và thêm query filter tự loại bản ghi đã xóa.
/// </summary>
public interface ISoftDeleteEntity : IAuditableEntity
{
    bool IsDeleted { get; set; }
    DateTime? NgayXoa { get; set; }
    string? NguoiXoa { get; set; }
}

public abstract class SoftDeleteEntity<TId> : AuditableEntity<TId>, ISoftDeleteEntity
{
    public bool IsDeleted { get; set; }
    public DateTime? NgayXoa { get; set; }
    public string? NguoiXoa { get; set; }

    protected SoftDeleteEntity() { }

    protected SoftDeleteEntity(TId id) : base(id) { }
}
