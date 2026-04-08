using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class BankOffersMap
{
    public static void MapBankOffers(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<BankOffer>(entity =>
        {
            entity.ToTable("bank_offers");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.LcRequestId)
                .HasColumnName("lc_request_id");

            entity.Property(e => e.BankId)
                .HasColumnName("bank_id");

            entity.Property(e => e.InterestRate)
                .HasColumnName("interest_rate");

            entity.Property(e => e.AmountOffered)
                .HasColumnName("amount_offered");

            entity.Property(e => e.ProcessingFee)
                .HasColumnName("processing_fee");

            entity.Property(e => e.ValidUntil)
                .HasColumnName("valid_until");

            entity.Property(e => e.Status)
                .HasColumnName("status")
                .HasMaxLength(50);

            entity.Property(e => e.CreatedAt)
                .HasColumnName("created_at");

            entity.HasOne(e => e.LcRequest)
                 .WithMany()
                 .HasForeignKey(e => e.LcRequestId)
                 .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.User)
                 .WithMany()
                 .HasForeignKey(e => e.BankId)
                 .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
