using netcore.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;

namespace CongDnKeKhaiService.Tests;

/// <summary>
/// Quy ước tên của BaseDbContext áp cho bảng mới, nhưng không được ghi đè tên đặt tay khi map
/// bảng có sẵn của hệ thống cũ (README, mục "Kế thừa schema Oracle có sẵn"). Chỉ dựng model, không cần DB.
/// </summary>
public class BaseDbContextNamingTests
{
    public class TinBai
    {
        public Guid Id { get; set; }
        public string? TieuDe { get; set; }
    }

    public class DoanhNghiepCu
    {
        public long Id { get; set; }
        public string? MaSoThue { get; set; }
    }

    private sealed class TestDbContext(DbContextOptions options) : BaseDbContext(options, null)
    {
        protected override string Schema => "AED";

        public DbSet<TinBai> TinBais => Set<TinBai>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<DoanhNghiepCu>(table =>
            {
                table.ToTable("DM_DOANH_NGHIEP", "QLDN_CU", t => t.ExcludeFromMigrations());
                table.Property(x => x.Id).HasColumnName("ID_DN");
                table.Property(x => x.MaSoThue).HasColumnName("MA_SO_THUE");
            });
            base.OnModelCreating(modelBuilder);
        }
    }

    [Fact]
    public void BangMoiTheoQuyUoc_BangCuGiuNguyenTenDatTay()
    {
        DbContextOptionsBuilder options = new();
        options.UseAedOracle("User Id=x;Data Source=x", "AED");
        using TestDbContext db = new(options.Options);
        // Model design-time dùng để kiểm tra mapping DB-first; ứng dụng không tạo migration.
        IModel model = db.GetService<IDesignTimeModel>().Model;

        IEntityType moi = model.FindEntityType(typeof(TinBai))!;
        Assert.Equal("TIN_BAIS", moi.GetTableName());
        Assert.Equal("AED", moi.GetSchema());
        Assert.Equal("tieu_de", moi.FindProperty(nameof(TinBai.TieuDe))!.GetColumnName());

        IEntityType cu = model.FindEntityType(typeof(DoanhNghiepCu))!;
        Assert.Equal("DM_DOANH_NGHIEP", cu.GetTableName());
        Assert.Equal("QLDN_CU", cu.GetSchema());
        Assert.True(cu.IsTableExcludedFromMigrations());
        Assert.Equal("ID_DN", cu.FindProperty(nameof(DoanhNghiepCu.Id))!.GetColumnName());
        Assert.Equal("MA_SO_THUE", cu.FindProperty(nameof(DoanhNghiepCu.MaSoThue))!.GetColumnName());
    }
}
