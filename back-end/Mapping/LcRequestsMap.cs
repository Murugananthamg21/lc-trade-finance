using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class LcRequestsMap
{
    public static void MapLcRequests(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<LcRequest>(entity =>
        {
            entity.ToTable("lc_requests");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.ExporterId)
                .HasColumnName("exporter_id");

            entity.Property(e => e.LcNumber)
               .HasColumnName("lc_number");

            entity.Property(e => e.ImporterName)
                .HasColumnName("importer_name")
                .HasMaxLength(255);

            entity.Property(e => e.ImporterCountry)
                .HasColumnName("importer_country")
                .HasMaxLength(100);

            entity.Property(e => e.ProductDescription)
                .HasColumnName("product_description");

            entity.Property(e => e.Amount)
                .HasColumnName("amount");

            entity.Property(e => e.Currency)
                .HasColumnName("currency")
                .HasMaxLength(20);

            entity.Property(e => e.ShipmentDate)
                .HasColumnName("shipment_date");

            entity.Property(e => e.ExpiryDate)
                .HasColumnName("expiry_date");

            entity.Property(e => e.Status)
                .HasColumnName("status")
                .HasMaxLength(50);

            entity.Property(e => e.CreatedAt)
                .HasColumnName("created_at");

            entity.Property(e => e.IsDeleted)
                .HasDefaultValue(false).HasColumnName("is_deleted");

            entity.HasOne(e => e.Exporter)
                 .WithMany()
                 .HasForeignKey(e => e.ExporterId)
                 .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(e => e.Documents)
                  .WithOne(d => d.LcRequest)
                  .HasForeignKey(d => d.LcRequestId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(e => e.BankOffers)
                  .WithOne(d => d.LcRequest)
                  .HasForeignKey(d => d.LcRequestId)
                  .OnDelete(DeleteBehavior.Cascade);

        });
    }
}
