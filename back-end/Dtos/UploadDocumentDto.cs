namespace digital_lc.Dtos;

public class UploadDocumentDto
{
    public int LcRequestId { get; set; }

    public string DocumentType { get; set; }

    public IFormFile File { get; set; }
}
