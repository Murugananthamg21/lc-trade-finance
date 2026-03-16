using System.Threading.Tasks;
using digital_lc.Data.Repository;
using digital_lc.Dtos;
using digital_lc.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Controllers;

[ApiController]
[Route("api/lc")]
public class LcController : ControllerBase
{
    private readonly IRepository<LcRequest> _lcRequestRepository;
    private readonly IRepository<Document> _documentRepository;

    public LcController(IRepository<LcRequest> lcRequestRepository, IRepository<Document> repository)
    {
        _lcRequestRepository = lcRequestRepository;
        _documentRepository = repository;
    }

    [HttpPost("create-lc")]
    public async Task<IActionResult> CreateLc([FromBody] CreateLcRequestDto model)
    {
        var lc = new LcRequest
        {
            ExporterId = model.ExporterId,
            ImporterName = model.ImporterName,
            ImporterCountry = model.ImporterCountry,
            ProductDescription = model.ProductDescription,
            Amount = model.Amount,
            Currency = model.Currency,
            ShipmentDate = model.ShipmentDate,
            ExpiryDate = model.ExpiryDate,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        var create =  await _lcRequestRepository.InsertAsync(lc);

        return Ok(new
        {
            message = "LC Request Created Successfully",
            lcId = create.Id
        });
    }
    [HttpPost("upload-lc-document")]
    public async Task<IActionResult> UploadDocument([FromForm] UploadDocumentDto model)
    {
        if (model.File == null || model.File.Length == 0)
        {
            return BadRequest("File is required");
        }

        var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "uploads");

        if (!Directory.Exists(folderPath))
        {
            Directory.CreateDirectory(folderPath);
        }

        var fileName = Guid.NewGuid() + Path.GetExtension(model.File.FileName);
        var filePath = Path.Combine(folderPath, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await model.File.CopyToAsync(stream);
        }

        var document = new Document
        {
            LcRequestId = model.LcRequestId,
            DocumentType = model.DocumentType,
            FilePath = fileName,
            UploadedAt = DateTime.UtcNow
        };

        await _documentRepository.InsertAsync(document);

        return Ok(new
        {
            message = "Document uploaded successfully"
        });
    }

    [HttpGet("lc-requests")]
    public IActionResult GetLcRequests()
    {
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
                lc.CreatedAt
            })
            .ToList();

        return Ok(lcRequests);
    }



}
