using digital_lc.Model;

namespace digital_lc.Services
{
    public interface ICurrentUser
    {
        Task<Users?> GetByIdAsync(int id);
        Task<Users> GetCurrentUserAsync();
    }
}
