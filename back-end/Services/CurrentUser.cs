using System.Security.Claims;
using digital_lc.Data.Repository;
using digital_lc.Model;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Services
{
    public class CurrentUser : ICurrentUser
    {
        private readonly IRepository<Users> _user;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private Users? _currentUser;

        public CurrentUser(IRepository<Users> userRepository, IHttpContextAccessor httpContextAccessor) { 
            this._user = userRepository;
            this._httpContextAccessor = httpContextAccessor;
        }


        #region Get By Id 
        public async Task<Users?> GetByIdAsync(int id)
        {
            var user = await _user.TableNoTracking.FirstOrDefaultAsync(a => a.Id == id);
            return user;
        }
        #endregion

        #region Current User
        public async Task<Users> GetCurrentUserAsync()
        {
            if (_currentUser != null)
                return _currentUser;

            var context = _httpContextAccessor?.HttpContext;
            if (context?.User?.Identity is not ClaimsIdentity identity || !identity.IsAuthenticated)
                return null;

            try
            {
                var userId = GetUserIdFromClaims();
                if (userId == null)
                {
                    return null;
                }

                _currentUser = await GetByIdAsync(userId.Value);
            }
            catch (Exception ex)
            {
                throw;
            }

            return _currentUser;
        }

        #endregion

        #region Get User Id in Claims

        private int? GetUserIdFromClaims()
        {
            var identity = _httpContextAccessor.HttpContext?.User?.Identity as ClaimsIdentity;
            var claim = identity?.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier); // <-- changed from PrimarySid to NameIdentifier
            return int.TryParse(claim?.Value, out int userId) ? userId : (int?)null;
        }
        #endregion


    }
}
