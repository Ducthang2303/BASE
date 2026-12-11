using AED.Contracts.Interfaces;
using AED.Infrastructure.Persistence;
using CongDnService.Application;
using Microsoft.EntityFrameworkCore;

namespace CongDnService.Infrastructure.Persistence;

public sealed class CongDnDbContext(DbContextOptions<CongDnDbContext> options, ICurrentUser? currentUser = null)
    : BaseDbContext(options, currentUser), ICongDnDbContext
{
    protected override string Schema => CongDnModule.Schema;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Cấu hình entity đặt ở Persistence/Configurations/*Configuration.cs (IEntityTypeConfiguration).
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CongDnDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
