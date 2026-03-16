using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Mapping;

public static class DocumentsMap
{
    public static void MapDocuments(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Document>(entity =>
        {
            entity.ToTable("documents");

            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                .HasColumnName("id")
                .ValueGeneratedOnAdd();

            entity.Property(e => e.LcRequestId)
                .HasColumnName("lc_request_id");

            entity.Property(e => e.DocumentType)
                .HasColumnName("document_type")
                .HasMaxLength(100);

            entity.Property(e => e.FilePath)
                .HasColumnName("file_path");

            entity.Property(e => e.UploadedAt)
                .HasColumnName("uploaded_at");
        });
    }
}
