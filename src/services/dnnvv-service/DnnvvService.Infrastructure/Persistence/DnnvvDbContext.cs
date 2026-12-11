using AED.Contracts.Interfaces;
using AED.Infrastructure.Persistence;
using DnnvvService.Application;
using Microsoft.EntityFrameworkCore;

namespace DnnvvService.Infrastructure.Persistence;

public sealed class DnnvvDbContext(DbContextOptions<DnnvvDbContext> options, ICurrentUser? currentUser = null)
    : BaseDbContext(options, currentUser), IDnnvvDbContext
{
    protected override string Schema => DnnvvModule.Schema;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Cấu hình entity đặt ở Persistence/Configurations/*Configuration.cs (IEntityTypeConfiguration).
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DnnvvDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
