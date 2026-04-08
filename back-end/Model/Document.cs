namespace digital_lc.Model;

public class Document
{
    public int Id { get; set; }
    public int LcRequestId { get; set; }
    public string DocumentType { get; set; }
    public string FilePath { get; set; }
    public DateTime UploadedAt { get; set; }

    public LcRequest LcRequest { get; set; }
}
