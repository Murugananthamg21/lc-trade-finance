using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class ExportersMap
{
    public static void MapExporters(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Exporter>(entity =>
        {
            entity.ToTable("exporters");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.UserId)
                .HasColumnName("user_id");

            entity.Property(e => e.CompanyName)
                .HasColumnName("company_name")
                .HasMaxLength(255);

            entity.Property(e => e.Country)
                .HasColumnName("country")
                .HasMaxLength(100);

            entity.Property(e => e.RegistrationNumber)
                .HasColumnName("registration_number")
                .HasMaxLength(150);

            entity.Property(e => e.ContactDetails)
                .HasColumnName("contact_details");

            entity.Property(e => e.VerifiedStatus)
                .HasColumnName("verified_status");
        });
    }
}
