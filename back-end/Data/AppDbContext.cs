using digital_lc.Mapping;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        UsersMap.MapUsers(modelBuilder);
        BanksMap.MapBanks(modelBuilder);
        ExportersMap.MapExporters(modelBuilder);
        BankOffersMap.MapBankOffers(modelBuilder);
        DocumentsMap.MapDocuments(modelBuilder);
        LcRequestsMap.MapLcRequests(modelBuilder);
        SelectedBankMap.MapSelectedBank(modelBuilder);
    }

    public new DbSet<TEntity> Set<TEntity>() where TEntity : class
    {
        return base.Set<TEntity>();
    }
}
