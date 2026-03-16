namespace digital_lc.Model;

public class Bank
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string BankName { get; set; }
    public string BankCode { get; set; }
    public string Country { get; set; }
    public string LicenseNumber { get; set; }
    public bool Status { get; set; }
}
