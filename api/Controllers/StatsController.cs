using api.Domain;
using api.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StatsController(CustomerDb customerDb, InvoiceDb invoiceDb) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult> GetStats()
    {
        var stats = new List<StatsDto>
        {
            await GetNumberOfCustomers(),
            await GetInvoiceTotals(Status.Pending),
            await GetInvoiceTotals(Status.Sent),
            await GetInvoiceTotals(Status.Overdue),
            await GetInvoiceTotals(Status.Paid),
        };

        return Ok(stats);
    }

    private async Task<StatsDto> GetNumberOfCustomers()
    {

        var count = await customerDb.Customers.CountAsync();
        return new StatsDto
        {
            Title = "Customers",
            Value = count
        };
    }

    private async Task<StatsDto> GetInvoiceTotals(Status status)
    {
        var invoices = await invoiceDb.Invoices
        .Include(invoice => invoice.LineItems)
        .Where(invoice => invoice.Status == status).ToListAsync();
        var amount = invoices.Sum(i => i.AmountCents);
        return new StatsDto
        {
            Title = status.ToString(),
            Value = amount,
            IsMonetaryValue = true
        };
    }

    public class StatsDto
    {
        public string Title { get; set; }
        public int Value { get; set; }
        public bool IsMonetaryValue { get; set; }
    }
}