namespace digital_lc.Model;

public class Exporter
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string CompanyName { get; set; }
    public string Country { get; set; }
    public string RegistrationNumber { get; set; }
    public string ContactDetails { get; set; }
    public bool VerifiedStatus { get; set; }
}