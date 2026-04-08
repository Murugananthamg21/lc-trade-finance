using digital_lc.Helpers;

namespace digital_lc.Model;

public class Users : EntityWithTimestamps
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!; // Password should be hashed before saving
    public string FullName { get; set; } = null!;
    public string Role { get; set; } = null!; // ADMIN / BANK / EXPORTER
    public bool IsActive { get; set; } = false;
    // Exporter specific
    public string? CompanyName { get; set; }
    public string? IECCode { get; set; }
    public string? Country { get; set; }

    // Bank specific
    public string? BankName { get; set; }
    public string? Branch { get; set; }
    public string? SwiftCode { get; set; }
}
