namespace digital_lc.Model;

public class SelectedBank
{
    public int Id { get; set; }
    public int LcRequestId { get; set; }
    public int BankId { get; set; }
    public DateTime SelectedAt { get; set; }
    public string Status { get; set; }
}
