namespace digital_lc.Dtos;

public class CreateLcRequestDto
{
    public int ExporterId { get; set; }

    public string ImporterName { get; set; }

    public string ImporterCountry { get; set; }

    public string ProductDescription { get; set; }

    public decimal Amount { get; set; }

    public string Currency { get; set; }

    public DateTime ShipmentDate { get; set; }

    public DateTime ExpiryDate { get; set; }
}
