namespace digital_lc.Helpers;

public abstract partial class BaseEntity
{
    public int Id { get; set; }
    public bool? IsDeleted { get; set; } = false;

}

public abstract partial class CreatableEntity : BaseEntity
{
    public DateTime? CreateDate { get; set; } = DateTime.UtcNow;
    public int? CreatedBy { get; set; } 
}

public abstract partial class AuditableEntity : CreatableEntity
{
    public DateTime? UpdatedDate { get; set; }
    public int? UpdatedBy { get; set; }
}

public abstract partial class EntityWithTimestamps : BaseEntity
{
    public DateTime? CreateDate { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedDate { get; set; }
}

