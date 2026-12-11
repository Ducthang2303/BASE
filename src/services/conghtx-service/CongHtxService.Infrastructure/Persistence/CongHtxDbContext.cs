using AED.Contracts.Interfaces;
using AED.Infrastructure.Persistence;
using CongHtxService.Application;
using Microsoft.EntityFrameworkCore;

namespace CongHtxService.Infrastructure.Persistence;

public sealed class CongHtxDbContext(DbContextOptions<CongHtxDbContext> options, ICurrentUser? currentUser = null)
    : BaseDbContext(options, currentUser), ICongHtxDbContext
{
    protected override string Schema => CongHtxModule.Schema;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Cấu hình entity đặt ở Persistence/Configurations/*Configuration.cs (IEntityTypeConfiguration).
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CongHtxDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
