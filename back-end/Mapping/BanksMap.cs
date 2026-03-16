using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class BanksMap
{
    public static void MapBanks(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Bank>(entity =>
        {
            entity.ToTable("banks");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.UserId)
                .HasColumnName("user_id");

            entity.Property(e => e.BankName)
                .HasColumnName("bank_name")
                .HasMaxLength(255);

            entity.Property(e => e.BankCode)
                .HasColumnName("bank_code")
                .HasMaxLength(100);

            entity.Property(e => e.Country)
                .HasColumnName("country")
                .HasMaxLength(100);

            entity.Property(e => e.LicenseNumber)
                .HasColumnName("license_number")
                .HasMaxLength(150);

            entity.Property(e => e.Status)
                .HasColumnName("status");
        });
    }
}
