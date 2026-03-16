using System.Threading.Tasks;
using digital_lc.Data.Repository;
using digital_lc.Dtos;
using digital_lc.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Controllers;

[ApiController]
[Route("api/bank-offer")]
public class BankOfferController : ControllerBase
{
    private readonly IRepository<BankOffer> _bankOfferRepository;
    private readonly IRepository<SelectedBank> _selectedBankRepository;

    public BankOfferController(IRepository<BankOffer> bankOfferRepository, IRepository<SelectedBank> selectedBankRepository)
    {
        _bankOfferRepository = bankOfferRepository;
        _selectedBankRepository = selectedBankRepository;
    }

    [HttpPost("submit-offer")]
    public async Task<IActionResult> SubmitOffer([FromBody] CreateBankOfferDto model)
    {
        var offer = new BankOffer
        {
            LcRequestId = model.LcRequestId,
            BankId = model.BankId,
            InterestRate = model.InterestRate,
            AmountOffered = model.AmountOffered,
            ProcessingFee = model.ProcessingFee,
            ValidUntil = model.ValidUntil,
            Status = "Submitted",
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
        var selectedBank = new SelectedBank
        {
            LcRequestId = model.LcRequestId,
            BankId = model.BankId,
            SelectedAt = DateTime.UtcNow,
            Status = "Selected"
        };

        await this._selectedBankRepository.InsertAsync(selectedBank);

        return Ok(new
        {
            message = "Bank selected successfully"
        });
    }
}
