using AED.Contracts.Interfaces;
using AED.Infrastructure.Persistence;
using CsdlHtxService.Application;
using Microsoft.EntityFrameworkCore;

namespace CsdlHtxService.Infrastructure.Persistence;

public sealed class CsdlHtxDbContext(DbContextOptions<CsdlHtxDbContext> options, ICurrentUser? currentUser = null)
    : BaseDbContext(options, currentUser), ICsdlHtxDbContext
{
    protected override string Schema => CsdlHtxModule.Schema;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Cấu hình entity đặt ở Persistence/Configurations/*Configuration.cs (IEntityTypeConfiguration).
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CsdlHtxDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
