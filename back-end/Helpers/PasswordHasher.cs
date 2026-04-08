namespace digital_lc.Helpers;
using BCrypt.Net;

public class PasswordHasher
{
    // Method to hash the password
    public static string HashPassword(string password)
    {
        return BCrypt.HashPassword(password, workFactor: 10);
    }

    // Method to validate if the entered password matches the hashed password
    public static bool VerifyPassword(string password, string hashedPassword)
    {
        if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(hashedPassword))
            return false;

        return BCrypt.Verify(password, hashedPassword);
    }
}
