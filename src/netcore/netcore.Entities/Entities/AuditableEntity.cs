namespace netcore.Entities.Entities;

/// <summary>Cột audit bắt buộc cho bảng DM_ / ND_ / UD_. BaseDbContext tự điền khi SaveChanges.</summary>
public interface IAuditableEntity
{
    DateTime NgayTao { get; set; }
    string NguoiTao { get; set; }
    DateTime? NgaySua { get; set; }
    string? NguoiSua { get; set; }
}

public abstract class AuditableEntity<TId> : Entity<TId>, IAuditableEntity
{
    public DateTime NgayTao { get; set; }
    public string NguoiTao { get; set; } = string.Empty;
    public DateTime? NgaySua { get; set; }
    public string? NguoiSua { get; set; }

    protected AuditableEntity() { }

    protected AuditableEntity(TId id) : base(id) { }
}
