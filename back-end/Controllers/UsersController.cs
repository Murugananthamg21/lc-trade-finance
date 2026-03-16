using System.Threading.Tasks;
using digital_lc.Data.Repository;
using digital_lc.Dtos;
using digital_lc.Helper;
using digital_lc.Helpers;
using digital_lc.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Controllers;

[ApiController]
[Route("api/user")]
public class UsersController : ControllerBase
{
    private readonly IRepository<Users> _userRepository;
    private readonly IConfiguration _config;

    public UsersController(IRepository<Users> userRepository, IConfiguration configuration)
    {
        _userRepository = userRepository;
        _config = configuration;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto model)
    {
        var userExist = await _userRepository.TableNoTracking.Where(a => a.Email.ToLower() == model.Email.ToLower()).FirstOrDefaultAsync();
        if (userExist != null)
        {
            return BadRequest(new { Message = "email already exsits !" });
        }

        var user = new Users
        {
            FullName = model.FullName,
            Email = model.Email,
            Role = model.Role,
            Password = PasswordHasher.HashPassword(model.Password),
        };

        var create = await _userRepository.InsertAsync(user);

        return Ok(new {message = "User registered successfully", create });
    }

    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginDto model)
    {
        var user = _userRepository.TableNoTracking.FirstOrDefault(x => x.Email == model.Email);

        if (user == null)
        {
            return Unauthorized("Invalid email or password");
        }

        if(!PasswordHasher.VerifyPassword(model.Password, user.Password))
        {
            return Unauthorized("Invalid email or password");
        }

        var jwtSecret = _config["JwtTokenSettings:Secret"];

        var token = LoginHelper.GenerateJwtTokenAsync(user, jwtSecret);

        return Ok(new
        {
            message = "Login successful",
            token = token,
            userId = user.Id,
            name = user.FullName,
            role = user.Role
        });
    }

}
