using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class UsersMap
{
    public static void MapUsers(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Users>(entity =>
        {
            entity.ToTable("users");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.Email)
                .HasColumnName("email")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.Password)
                .HasColumnName("password")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.FullName)
                .HasColumnName("full_name")
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.Role)
                .HasColumnName("role")
                .HasMaxLength(50)
                .IsRequired();

            entity.Property(e => e.IsActive)
                .HasColumnName("is_active")
                .HasDefaultValue(false)
                .IsRequired();

            entity.Property(e => e.IsDeleted)
                .HasColumnName("is_deleted")
                .IsRequired(false);

            entity.Property(e => e.CreateDate)
                .HasColumnName("created_date");

            entity.Property(e => e.UpdatedDate)
                .HasColumnName("updated_date");

            // Exporter fields
            entity.Property(e => e.CompanyName)
                .HasColumnName("company_name")
                .HasMaxLength(255);

            entity.Property(e => e.IECCode)
                .HasColumnName("iec_code")
                .HasMaxLength(50);

            entity.Property(e => e.Country)
                .HasColumnName("country")
                .HasMaxLength(100);

            // Bank fields
            entity.Property(e => e.BankName)
                .HasColumnName("bank_name")
                .HasMaxLength(255);

            entity.Property(e => e.Branch)
                .HasColumnName("branch")
                .HasMaxLength(255);

            entity.Property(e => e.SwiftCode)
                .HasColumnName("swift_code")
                .HasMaxLength(50);
        });
    }
}
