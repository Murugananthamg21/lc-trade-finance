using System.Threading.Tasks;
using digital_lc.Data;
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
[Route("api/lc")]
public class LcController : ControllerBase
{
    private readonly IRepository<LcRequest> _lcRequestRepository;
    private readonly IRepository<Document> _documentRepository;
    private readonly ICurrentUser _currentUser;
    private readonly AppDbContext _context;

    public LcController(IRepository<LcRequest> lcRequestRepository, IRepository<Document> repository, AppDbContext contect, ICurrentUser currentUser)
    {
        _lcRequestRepository = lcRequestRepository;
        _documentRepository = repository;
        _context = contect;
        _currentUser = currentUser;
    }

    [HttpPost("create-lc-with-documents")]
    public async Task<IActionResult> CreateLcWithDocuments([FromForm] CreateLcRequestDto model)
    {
        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var currentUser = await _currentUser.GetCurrentUserAsync();
                if (currentUser == null)
                    return BadRequest(new { message = "Current User not found!" });

                // ✅ Step 1: Create LC
                var lc = new LcRequest
                {
                    ExporterId = currentUser.Id,
                    LcNumber = model.LcNumber,
                    ImporterName = model.ImporterName,
                    ImporterCountry = model.ImporterCountry,
                    ProductDescription = model.ProductDescription,
                    Amount = model.Amount,
                    Currency = model.Currency,
                    ShipmentDate = model.ShipmentDate,
                    ExpiryDate = model.ExpiryDate,
                    Status = "Pending",
                    CreatedAt = DateTime.UtcNow,
                    IsDeleted = false
                };

                await _lcRequestRepository.InsertAsync(lc);

                var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads");
                Directory.CreateDirectory(folderPath);

                var documents = new List<Document>();
                var fileTasks = new List<Task>();

                async Task HandleFile(IFormFile file, string docType)
                {
                    if (file == null) return;

                    var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                    var filePath = Path.Combine(folderPath, fileName);

                    using var stream = new FileStream(filePath, FileMode.Create, FileAccess.Write, FileShare.None, 81920, true);
                    await file.CopyToAsync(stream);

                    documents.Add(new Document
                    {
                        LcRequestId = lc.Id,
                        DocumentType = docType,
                        FilePath = fileName,
                        UploadedAt = DateTime.UtcNow
                    });
                }

                // Parallel file processing
                fileTasks.Add(HandleFile(model.LcDocument, "LC_DOCUMENT"));

                if (model.SupportingDocuments != null)
                {
                    foreach (var file in model.SupportingDocuments)
                    {
                        fileTasks.Add(HandleFile(file, "SUPPORTING_DOCUMENT"));
                    }
                }

                fileTasks.Add(HandleFile(model.InvoiceDocument, "INVOICE_DOCUMENT"));

                await Task.WhenAll(fileTasks);

                if (documents.Any())
                {
                    await _documentRepository.AddRangeAsync(documents);
                }

                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "LC + Documents created successfully",
                    lcId = lc.Id
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, ex.Message);
            }
        });
    }


    [HttpGet("lc-requests")]
    public async Task<IActionResult> GetLcRequests()
    {
        var currentUser = await this._currentUser.GetCurrentUserAsync();
        if (currentUser == null) return BadRequest(new { message = "Current User not fount !", });

        var lcRequests = _lcRequestRepository.TableNoTracking
            .Select(lc => new
            {
                lc.Id,
                lc.ExporterId,
                lc.ImporterName,
                lc.ImporterCountry,
                lc.ProductDescription,
                lc.Amount,
                lc.Currency,
                lc.ShipmentDate,
                lc.ExpiryDate,
                lc.Status,
                lc.CreatedAt,
                lc.IsDeleted
            }).Where(a => a.ExporterId == currentUser.Id && a.IsDeleted == false)
            .ToList();

        return Ok(lcRequests);
    }

    [HttpGet("exporter-dashboard")]
    public async Task<IActionResult> GetExporterDashboard()
    {
        var currentUser = await _currentUser.GetCurrentUserAsync();
        if (currentUser == null)
            return BadRequest(new { message = "Current user not found!" });

        var chartStartMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1).AddMonths(-5);

        var lcRequests = await _context.Set<LcRequest>()
            .AsNoTracking()
            .Include(lc => lc.BankOffers)
            .Where(lc => lc.ExporterId == currentUser.Id && lc.IsDeleted != true)
            .ToListAsync();

        var acceptedLoans = lcRequests.Count(lc =>
            string.Equals(lc.Status, "Accepted", StringComparison.OrdinalIgnoreCase) ||
            (lc.BankOffers?.Any(offer => string.Equals(offer.Status, "Accepted", StringComparison.OrdinalIgnoreCase)) ?? false));

        var chartData = Enumerable.Range(0, 6)
            .Select(offset => chartStartMonth.AddMonths(offset))
            .Select(month => new
            {
                month = month.ToString("MMM yyyy"),
                count = lcRequests.Count(lc => lc.CreatedAt.Year == month.Year && lc.CreatedAt.Month == month.Month)
            })
            .ToList();

        return Ok(new
        {
            summary = new
            {
                totalLoans = lcRequests.Count,
                acceptedLoans,
                pendingLoans = Math.Max(lcRequests.Count - acceptedLoans, 0)
            },
            createdLoansChart = chartData
        });
    }


    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAsync(int id)
    {
        var loan = await _lcRequestRepository.GetByIdAsync(id);

        if (loan == null)
            return NotFound(new { message = "Loan not found!" });

        // Soft delete
        loan.IsDeleted = true;

        await _lcRequestRepository.UpdateAsync(loan);

        return Ok(new { message = "Loan deleted successfully" });
    }

    [HttpGet("lc-list")]
    public async Task<IActionResult> GetAllList()
    {
        var lcRequests = await _lcRequestRepository.TableNoTracking
            .Include(a => a.Exporter)
            .Where(a => a.IsDeleted != true)
            .Select(lc => new
            {
                lc.Id,
                lc.ExporterId,
                lc.ImporterName,
                lc.ImporterCountry,
                lc.ProductDescription,
                lc.Amount,
                lc.Currency,
                lc.ShipmentDate,
                lc.ExpiryDate,
                lc.Status,
                lc.CreatedAt,
                lc.IsDeleted,
                lc.LcNumber,

                ExporterName = lc.Exporter != null ? lc.Exporter.FullName : null,
                CompanyName = lc.Exporter != null ? lc.Exporter.CompanyName : null,
                IECCode = lc.Exporter != null ? lc.Exporter.IECCode : null
            })
            .ToListAsync();

        return Ok(lcRequests);
    }

    [HttpGet("lc-list/{id}")]
    public async Task<IActionResult> GetLoanByIdAsync(int id)
    {
        var loan = await _lcRequestRepository.TableNoTracking
            .Include(a => a.Exporter)
            .Include(a => a.Documents)
            .FirstOrDefaultAsync(a => a.Id == id && a.IsDeleted != true);

        if (loan == null)
            return NotFound(new { message = "Loan not found!" });

        return Ok(loan);
    }

}
