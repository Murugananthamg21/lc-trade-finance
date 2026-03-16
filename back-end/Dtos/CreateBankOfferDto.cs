namespace digital_lc.Dtos;

public class CreateBankOfferDto
{
    public int LcRequestId { get; set; }

    public int BankId { get; set; }

    public decimal InterestRate { get; set; }

    public decimal AmountOffered { get; set; }

    public decimal ProcessingFee { get; set; }

    public DateTime ValidUntil { get; set; }
}