

namespace digital_lc.Options;

public static class GlobalTags
{
    public const string REQUIRED_ERROR_MESSAGE = "{0} is required.";
    public const string LENGTH_ERROR_MESSAGE = "{0} allows {2} to {1} characters only.";
    public const string LENGTH_ERROR_MESSAGE2 = "{0} allowed only {1} characters";
    public const string EMAIL_FORMAT_ERROR = "Email incorrect format";
    public const string PASSWORD_FORMAT = @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*(_|[^\w])).+$";
    public const string MOBILE_FORMAT = "{0} allowed only {1} digits";
    public const string GST_FORMAT = @"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9]{1}[A-Z]{1}[A-Z0-9]{1}$";
    public const string GST_ERROR_MESSAGE = "GST number is incorrect format";
    public const string PAN_FORMAT = @"^[A-Z]{5}[0-9]{4}[A-Z]{1}$|^\d{2}-\d{7}$";
    public const string PAN_ERROR_MESSAGE = "PAN number is incorrect format";
    public const string EMAIL_FORMAT = @"^[\w!#$%&'*+\-/=?^_`{|}~]+(\.[\w!#$%&'*+\-/=?^_`{|}~]+)*@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,24}$";
    public const string MICR_FORMAT = @"^\d{9}$";
    public const string MICR_ERROR_MESSAGE = "Invalid MICR Code format. It must be exactly 9 digits.";
    public const string IFSC_FORMAT = @"^[A-Za-z]{4}\d{7}$";
    public const string IFSC_ERROR_MESSAGE = "Invalid IFSC Code format.";
    public const string MOBILE_NO_FORMAT = @"^(\+91[ -]?)?[7-9][0-9]{9}$|^(\+1[ -]?)?(\d{3}[ -]?)?\d{3}[ -]?\d{4}$";
    public const string MOBILE_NO_ERROR_MESSAGE = "Invalid Mobile Number format.";
    public const string SWIFT_CODE_FORMAT = @"^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$";
    public const string SWIFT_CODE_ERROR_MESSAGE = "Invalid SWIFT Code format.";
    public const string AADHAAR_NO_FORMAT = @"^\d{12}$";
    public const string AADHAAR_NO_ERROR_MESSAGE = "Invalid Aadhaar Number format.";
    public const string ROUTING_NO_FORMAT = @"^\d{9}$";
    public const string ROUTING_NO_ERROR_MESSAGE = "Invalid Routing Number format. It must be exactly 9 digits.";
    public const string IE_CODE_FORMAT = @"^\d{10}$";
    public const string IE_CODE_ERROR_MESSAGE = "Invalid IE Code format. It must be exactly 10 digits.";
    public const string DEFAULT_DATE_FORMAT = "DD MMM YYYY";
}