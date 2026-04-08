using System.Data;
using System.Threading.Tasks;
using Dapper;
using digital_lc.Data.Repository;
using digital_lc.Dtos;
using digital_lc.Helper;
using digital_lc.Helpers;
using digital_lc.Model;
using digital_lc.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace digital_lc.Controllers;

[ApiController]
[Route("api/auth")]
public class UsersController : ControllerBase
{
    private readonly IRepository<Users> _userRepository;
    private readonly IRepository<BankOffer> _bankOfferRepository;
    private readonly IConfiguration _config;
    private readonly ICurrentUser _currentUser;

    public UsersController(IRepository<Users> userRepository, IRepository<BankOffer> bankOfferRepository, IConfiguration configuration, ICurrentUser current)
    {
        _userRepository = userRepository;
        _bankOfferRepository = bankOfferRepository;
        _config = configuration;
        _currentUser = current;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto model)
    {
        await using var connection = new NpgsqlConnection(_config.GetConnectionString("DBContext"));

        const string userExistsSql = """
            SELECT id
            FROM users
            WHERE LOWER(email) = LOWER(@Email)
            LIMIT 1;
            """;

        var userExist = await connection.ExecuteScalarAsync<int?>(userExistsSql, new { model.Email });
        if (userExist != null)
        {
            return BadRequest(new { Message = "email already exsits !" });
        }

        var user = new Users
        {
            FullName = model.FullName,
            Email = model.Email,
            Role = model.Role,
            Password =  PasswordHasher.HashPassword(model.Password),
        };

        if (model.Role.ToLower() == "exporter")
        {
            user.CompanyName = model.CompanyName;
            user.IECCode = model.IECCode;
            user.Country = model.Country;
        }
        else if (model.Role.ToLower() == "bank")
        {
            user.BankName = model.BankName;
            user.Branch = model.Branch;
            user.SwiftCode = model.SwiftCode;
        }

        const string insertUserSql = """
            INSERT INTO users
            (
                email,
                password,
                full_name,
                role,
                is_active,
                is_deleted,
                created_date,
                updated_date,
                company_name,
                iec_code,
                country,
                bank_name,
                branch,
                swift_code
            )
            VALUES
            (
                @Email,
                @Password,
                @FullName,
                @Role,
                @IsActive,
                @IsDeleted,
                @CreateDate,
                @UpdatedDate,
                @CompanyName,
                @IECCode,
                @Country,
                @BankName,
                @Branch,
                @SwiftCode
            )
            RETURNING
                id AS "Id",
                email AS "Email",
                password AS "Password",
                full_name AS "FullName",
                role AS "Role",
                is_active AS "IsActive",
                is_deleted AS "IsDeleted",
                created_date AS "CreateDate",
                updated_date AS "UpdatedDate",
                company_name AS "CompanyName",
                iec_code AS "IECCode",
                country AS "Country",
                bank_name AS "BankName",
                branch AS "Branch",
                swift_code AS "SwiftCode";
            """;

        var create = await connection.QuerySingleAsync<Users>(insertUserSql, user);

        return Ok(new {message = "User registered successfully", create });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto model)
    {
        var user = await _userRepository.TableNoTracking
            .Where(x => x.Email == model.Email)
            .Select(x => new LoginUserDto
            {
                Id = x.Id,
                FullName = x.FullName,
                Email = x.Email,
                Password = x.Password,
                Role = x.Role
            })
            .FirstOrDefaultAsync();

        if (user == null)
        {
            return Unauthorized(new { message = "Invalid email or password" });
        }

        if(!PasswordHasher.VerifyPassword(model.Password, user.Password))
        {
            return Unauthorized(new { message = "Invalid email or password" });
        }

        var jwtSecret = _config["JwtTokenSettings:Secret"];
        var issuer = _config["JwtTokenSettings:Issuer"];
        var audience = _config["JwtTokenSettings:Audience"];

        var token = LoginHelper.GenerateJwtToken(user, jwtSecret, issuer, audience);

        return Ok(new
        {
            message = "Login successful",
            token = token,
            userId = user.Id,
            name = user.FullName,
            email = user.Email,
            role = user.Role
        });
    }

    [HttpGet("users-list/{user}")]
    public async Task<IActionResult> GetUsers(string user)
    {
        if (string.IsNullOrEmpty(user))
            return BadRequest(new { message = "User role is required!" });

        user = user.Trim().ToLower();

        object users;

        if (user == "exporter")
        {
            users = await _userRepository.TableNoTracking
                .Where(a => a.Role.ToLower() == user)
                .Select(a => new
                {
                    a.Email,
                    a.FullName,
                    a.IsActive,
                    a.CompanyName,
                    a.Country,
                    a.IECCode
                })
                .ToListAsync();
        }
        else
        {
            users = await _userRepository.TableNoTracking
                .Where(a => a.Role.ToLower() == user)
                .Select(a => new
                {
                    a.Email,
                    a.FullName,
                    a.IsActive,
                    a.BankName,
                    a.Branch,
                    a.Country,
                    a.SwiftCode
                })
                .ToListAsync();
        }

        return Ok(users);
    }

    [Authorize]
    [HttpGet("admin-dashboard")]
    public async Task<IActionResult> GetAdminDashboard()
    {
        var currentUser = await _currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var chartStartMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1).AddMonths(-5);

        var users = await _userRepository.TableNoTracking
            .Where(user => user.IsDeleted != true)
            .ToListAsync();

        var acceptedOffers = await _bankOfferRepository.TableNoTracking
            .Include(offer => offer.LcRequest)
            .Where(offer =>
                offer.Status == "Accepted" &&
                offer.LcRequest.IsDeleted != true)
            .ToListAsync();

        var exporterCount = users.Count(user => string.Equals(user.Role, "Exporter", StringComparison.OrdinalIgnoreCase));
        var financierCount = users.Count(user => string.Equals(user.Role, "Bank", StringComparison.OrdinalIgnoreCase));

        var chartData = Enumerable.Range(0, 6)
            .Select(offset => chartStartMonth.AddMonths(offset))
            .Select(month => new
            {
                month = month.ToString("MMM yyyy"),
                exporters = users.Count(user =>
                    string.Equals(user.Role, "Exporter", StringComparison.OrdinalIgnoreCase) &&
                    user.CreateDate.HasValue &&
                    user.CreateDate.Value.Year == month.Year &&
                    user.CreateDate.Value.Month == month.Month),
                financiers = users.Count(user =>
                    string.Equals(user.Role, "Bank", StringComparison.OrdinalIgnoreCase) &&
                    user.CreateDate.HasValue &&
                    user.CreateDate.Value.Year == month.Year &&
                    user.CreateDate.Value.Month == month.Month),
                acceptedLoans = acceptedOffers.Count(offer =>
                    offer.CreatedAt.Year == month.Year &&
                    offer.CreatedAt.Month == month.Month)
            })
            .ToList();

        return Ok(new
        {
            summary = new
            {
                totalExporters = exporterCount,
                totalFinanciers = financierCount,
                totalAcceptedLoans = acceptedOffers.Count
            },
            adminOverviewChart = chartData
        });
    }

    [HttpGet]
    public async Task<IActionResult> getUsersAsync()
    {
        var currentUser = await _currentUser.GetCurrentUserAsync();

        if (currentUser == null) return BadRequest(new { Message = "User Not Found !"});

        return Ok(currentUser);
    }
}
