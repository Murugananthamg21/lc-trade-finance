namespace digital_lc.Model;

public class LcRequest
{
    public int Id { get; set; }
    public int ExporterId { get; set; }
    public string LcNumber { get; set; }
    public string ImporterName { get; set; }
    public string ImporterCountry { get; set; }
    public string ProductDescription { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; }
    public DateTime ShipmentDate { get; set; }
    public DateTime ExpiryDate { get; set; }
    public string Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool? IsDeleted { get; set; } = false;
    public Users? Exporter { get; set; }

    public ICollection<Document> Documents { get; set; }

    public ICollection<BankOffer> BankOffers { get; set; }
}
