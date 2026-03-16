using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class SelectedBankMap
{
    public static void MapSelectedBank(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<SelectedBank>(entity =>
        {
            entity.ToTable("selected_bank");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.LcRequestId)
                .HasColumnName("lc_request_id");

            entity.Property(e => e.BankId)
                .HasColumnName("bank_id");

            entity.Property(e => e.SelectedAt)
                .HasColumnName("selected_at");

            entity.Property(e => e.Status)
                .HasColumnName("status")
                .HasMaxLength(50);
        });
    }
}
