using System.Threading.Tasks;
using digital_lc.Data.Repository;
using digital_lc.Dtos;
using digital_lc.Model;
using digital_lc.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Controllers;

[ApiController]
[Authorize]
[Route("api/bank-offer")]
public class BankOfferController : ControllerBase
{
    private readonly IRepository<BankOffer> _bankOfferRepository;
    private readonly IRepository<SelectedBank> _selectedBankRepository;
    private readonly ICurrentUser _currentUser;
    private readonly IRepository<LcRequest> _lcRepository;

    public BankOfferController(IRepository<BankOffer> bankOfferRepository, IRepository<SelectedBank> selectedBankRepository, ICurrentUser currentUser, IRepository<LcRequest> lcRepository  )
    {   
        _bankOfferRepository = bankOfferRepository;
        _selectedBankRepository = selectedBankRepository;
        _currentUser = currentUser;
        _lcRepository = lcRepository;

    }

    [HttpPost("submit-offer")]
    public async Task<IActionResult> SubmitOffer([FromBody] CreateBankOfferDto model)
    {
        var currentUser = await this._currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var offer = new BankOffer
        {
            LcRequestId = model.LcRequestId,
            BankId = currentUser.Id,
            InterestRate = model.InterestRate,
            AmountOffered = model.AmountOffered,
            ProcessingFee = model.ProcessingFee,
            ValidUntil = model.ValidUntil,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        await _bankOfferRepository.InsertAsync(offer);

        return Ok(new
        {
            message = "Bank offer submitted successfully"
        });
    }

    [HttpPost("select-bank")]
    public async Task<IActionResult> SelectBank([FromBody] SelectBankDto model)
    {
        var loans = await _bankOfferRepository.Table
            .Where(a => a.LcRequestId == model.LcRequestId)
            .ToListAsync();

        if (!loans.Any())
            return NotFound(new { message = "No offers found for this LC!" });

        foreach (var loan in loans)
        {
            if (loan.Id == model.BankOfferId)
            {
                loan.Status = "Accepted";
            }
            else
            {
                loan.Status = "Rejected";
            }
            await _bankOfferRepository.UpdateAsync(loan);
        }

        var lcRequest = await _lcRepository.GetByIdAsync(model.LcRequestId);
        if (lcRequest != null)
        {
            lcRequest.Status = "Accepted";
            await _lcRepository.UpdateAsync(lcRequest);
        }

        return Ok(new { message = "Bank offer selected successfully!" });
    }


    [HttpGet("offers-list")]
    public async Task<IActionResult> GetOffersListByBank()
    {
        var currentUser = await this._currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var loans = await _bankOfferRepository.TableNoTracking
            .Where(a => a.BankId == currentUser.Id)
            .Include(a => a.LcRequest)
                .ThenInclude(lc => lc.Exporter) // optional
            .Where(a => a.LcRequest.IsDeleted != true)
            .Select(a => new
            {
                a.Id,
                a.BankId,
                a.AmountOffered,
                a.InterestRate,
                a.Status,

                Lc = new
                {
                    a.LcRequest.Id,
                    a.LcRequest.LcNumber,
                    a.LcRequest.Amount,
                    a.LcRequest.Currency,
                    a.LcRequest.Status,

                    ExporterName = a.LcRequest.Exporter != null ? a.LcRequest.Exporter.FullName : null,
                    CompanyName = a.LcRequest.Exporter != null ? a.LcRequest.Exporter.CompanyName : null
                }
            })
            .ToListAsync();

        return Ok(loans);
    }

    [HttpGet("financier-dashboard")]
    public async Task<IActionResult> GetFinancierDashboard()
    {
        var currentUser = await _currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var chartStartMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1).AddMonths(-5);

        var offers = await _bankOfferRepository.TableNoTracking
            .Include(offer => offer.LcRequest)
            .Where(offer => offer.BankId == currentUser.Id && offer.LcRequest.IsDeleted != true)
            .ToListAsync();

        var acceptedLoans = offers.Count(offer => string.Equals(offer.Status, "Accepted", StringComparison.OrdinalIgnoreCase));
        var rejectedLoans = offers.Count(offer => string.Equals(offer.Status, "Rejected", StringComparison.OrdinalIgnoreCase));

        var chartData = Enumerable.Range(0, 6)
            .Select(offset => chartStartMonth.AddMonths(offset))
            .Select(month => new
            {
                month = month.ToString("MMM yyyy"),
                count = offers.Count(offer => offer.CreatedAt.Year == month.Year && offer.CreatedAt.Month == month.Month)
            })
            .ToList();

        return Ok(new
        {
            summary = new
            {
                totalOfferedLoans = offers.Count,
                acceptedLoans,
                rejectedLoans
            },
            offeredLoansChart = chartData
        });
    }

    [HttpGet("exporter-offers-list")]
    public async Task<IActionResult> GetOffersListByExporter()
    {
        var currentUser = await this._currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var loans = await _lcRepository.TableNoTracking
            .Where(a => a.ExporterId == currentUser.Id)
            .Include(lc => lc.BankOffers)
                .ThenInclude(offer => offer.User)
            .SelectMany(lc => lc.BankOffers, (lc, offer) => new { lc, offer })
            .Select(x => new
            {
                LcAmount = x.lc.Amount,
                Currency = x.lc.Currency,
                LcNumber = x.lc.LcNumber,
                LcId = x.lc.Id,
                bank = new
                {
                    x.offer.User.FullName,
                    x.offer.User.BankName,
                    x.offer.User.Branch,
                    x.offer.User.SwiftCode,
                    x.offer.User.Id
                },
                BankOffer = new
                {
                    x.offer.InterestRate,
                    x.offer.AmountOffered,
                    x.offer.Status,
                    x.offer.Id
                }
            }).ToListAsync();

        return Ok(loans);
    }

    [HttpGet("exporter-accepted-offers")]
    public async Task<IActionResult> GetAccOffersByExporter()
    {
        var currentUser = await this._currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var loans = await _lcRepository.TableNoTracking
            .Where(lc => lc.ExporterId == currentUser.Id && lc.IsDeleted != true)
            .SelectMany(lc => lc.BankOffers
                .Where(offer => offer.Status == "Accepted"), // ✅ filter here
                (lc, offer) => new
                {
                    LcAmount = lc.Amount,
                    Currency = lc.Currency,
                    LcNumber = lc.LcNumber,
                    LcId = lc.Id,

                    Bank = offer.User != null ? new
                    {
                        offer.User.Id,
                        offer.User.FullName,
                        offer.User.BankName,
                        offer.User.Branch,
                        offer.User.SwiftCode
                    } : null,

                    BankOffer = new
                    {
                        offer.Id,
                        offer.InterestRate,
                        offer.AmountOffered,
                        offer.Status
                    }
                })
            .ToListAsync();

        return Ok(loans);
    }

    [HttpGet("bank-accepted-offers")]
    public async Task<IActionResult> GetBankOffersListByBank()
    {
        var currentUser = await this._currentUser.GetCurrentUserAsync();

        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var loans = await _bankOfferRepository.TableNoTracking
            .Where(a => a.BankId == currentUser.Id && a.Status == "Accepted")
            .Include(a => a.LcRequest)
                .ThenInclude(lc => lc.Exporter) // optional
            .Where(a => a.LcRequest.IsDeleted != true)
            .Select(a => new
            {
                a.Id,
                a.BankId,
                a.AmountOffered,
                a.InterestRate,
                a.Status,

                Lc = new
                {
                    a.LcRequest.Id,
                    a.LcRequest.LcNumber,
                    a.LcRequest.Amount,
                    a.LcRequest.Currency,
                    a.LcRequest.Status,

                    ExporterName = a.LcRequest.Exporter != null ? a.LcRequest.Exporter.FullName : null,
                    CompanyName = a.LcRequest.Exporter != null ? a.LcRequest.Exporter.CompanyName : null
                }
            })
            .ToListAsync();

        return Ok(loans);
    }


    [HttpGet("admin-accepted-offers")]
    public async Task<IActionResult> GetAdminOffersListByBank()
    {

        var loans = await _bankOfferRepository.TableNoTracking
            .Where(a =>  a.Status == "Accepted")
            .Include(a => a.LcRequest)
                .ThenInclude(lc => lc.Exporter) // optional
            .Where(a => a.LcRequest.IsDeleted != true)
            .Select(a => new
            {
                a.Id,
                a.BankId,
                a.AmountOffered,
                a.InterestRate,
                a.Status,

                Lc = new
                {
                    a.LcRequest.Id,
                    a.LcRequest.LcNumber,
                    a.LcRequest.Amount,
                    a.LcRequest.Currency,
                    a.LcRequest.Status,

                    ExporterName = a.LcRequest.Exporter != null ? a.LcRequest.Exporter.FullName : null,
                    CompanyName = a.LcRequest.Exporter != null ? a.LcRequest.Exporter.CompanyName : null
                }
            })
            .ToListAsync();

        return Ok(loans);
    }
}
