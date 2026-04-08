using System.ComponentModel.DataAnnotations;

namespace digital_lc.Dtos;

public class RegisterDto : IValidatableObject
{
    [Required]
    public string FullName { get; set; } = null!;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = null!;

    [Required]
    public string Password { get; set; } = null!;

    [Required]
    public string Role { get; set; } = null!;

    // Exporter fields
    public string? CompanyName { get; set; }
    public string? IECCode { get; set; }
    public string? Country { get; set; }

    // Bank fields
    public string? BankName { get; set; }
    public string? Branch { get; set; }
    public string? SwiftCode { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var role = Role?.ToLower();

        if (role == "exporter")
        {
            if (string.IsNullOrWhiteSpace(CompanyName))
                yield return new ValidationResult("CompanyName is required for Exporter role.", new[] { nameof(CompanyName) });
            
            if (string.IsNullOrWhiteSpace(IECCode))
                yield return new ValidationResult("IECCode is required for Exporter role.", new[] { nameof(IECCode) });
                
            if (string.IsNullOrWhiteSpace(Country))
                yield return new ValidationResult("Country is required for Exporter role.", new[] { nameof(Country) });
        }
        else if (role == "bank")
        {
            if (string.IsNullOrWhiteSpace(BankName))
                yield return new ValidationResult("BankName is required for Bank role.", new[] { nameof(BankName) });
                
            if (string.IsNullOrWhiteSpace(Branch))
                yield return new ValidationResult("Branch is required for Bank role.", new[] { nameof(Branch) });
                
            if (string.IsNullOrWhiteSpace(SwiftCode))
                yield return new ValidationResult("SwiftCode is required for Bank role.", new[] { nameof(SwiftCode) });
        }
    }
}
