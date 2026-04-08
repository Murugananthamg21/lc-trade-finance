namespace digital_lc.Model;

public class BankOffer
{
    public int Id { get; set; }
    public int LcRequestId { get; set; }
    public int BankId { get; set; }
    public decimal InterestRate { get; set; }
    public decimal AmountOffered { get; set; }
    public decimal ProcessingFee { get; set; }
    public DateTime ValidUntil { get; set; }
    public string Status { get; set; }
    public DateTime CreatedAt { get; set; }

    public LcRequest LcRequest { get; set; }

    public Users User { get; set; }
}
