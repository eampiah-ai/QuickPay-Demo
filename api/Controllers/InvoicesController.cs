using api.Domain;
using api.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Resend;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoicesController(InvoiceDb db, CustomerDb customerDb, IOptions<ResendConfig> resendConfig) : ControllerBase
{

    [HttpGet]
    public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetAll()
    {
        return await db.Invoices
        .Include(invoice => invoice.Customer)
        .Include(invoice => invoice.LineItems)
        .Select(invoice => new InvoiceDto(invoice.Id, invoice.Customer.Id, invoice.AmountCents, invoice.Description, invoice.DueDate, invoice.PublicId, invoice.Status.ToString(), invoice.LineItems))
        .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<InvoiceDto>> Get(string id)
    {
        return await db.Invoices
        .Include(invoice => invoice.Customer)
        .Include(invoice => invoice.LineItems)
        .Where(invoice => string.Equals(id, invoice.Id))
        .Select(invoice => new InvoiceDto(invoice.Id, invoice.Customer.Id, invoice.AmountCents, invoice.Description, invoice.DueDate, invoice.PublicId, invoice.Status.ToString(), invoice.LineItems))
        .FirstOrDefaultAsync() is InvoiceDto invoice ? Ok(invoice) : NotFound();
    }

    [HttpPost]
    public async Task<ActionResult> Create(CreateInvoiceDto dto)
    {
        var customer = await customerDb.Customers.FirstOrDefaultAsync(customer => string.Equals(customer.Id, dto.CustomerId));

        if (customer == null)
        {
            return NotFound("Customer not found");
        }
        db.Entry(customer).State = EntityState.Unchanged;
        var invoice = new Invoice
        {
            Id = Guid.NewGuid().ToString(),
            Customer = customer,
            DueDate = dto.DueDate,
            Description = dto.Description!,
            PublicId = InvoiceIdGenerator.GeneratePublicId()
        };
        db.Invoices.Add(invoice);
        await db.SaveChangesAsync();

        return Created($"/invoices/{invoice.Id}", invoice);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> Update(string id, [FromBody] InvoiceDto dto)
    {
        if (!string.Equals(id, dto.Id, StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest("Mismatched Ids");
        }
        var customer = await customerDb.Customers.FirstOrDefaultAsync(customer => string.Equals(customer.Id, dto.CustomerId));

        if (customer == null)
        {
            return NotFound("Customer not found");
        }

        var validStatus = Enum.TryParse<Status>(dto.Status, out var updatedStatus);
        var updatedInvoice = new Invoice
        {
            Id = id,
            Customer = customer,
            DueDate = dto.DueDate,
            Description = dto.Description!,
            PublicId = dto.PublicId,
            Status = updatedStatus
        };

        db.Invoices.Update(updatedInvoice);
        await db.SaveChangesAsync();
        return Accepted();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var entity = await db.Invoices.FindAsync(id);
        if (entity != null)
        {
            db.Invoices.Remove(entity);
            await db.SaveChangesAsync();
        }
        return Ok();
    }

    [HttpPost("{id}/send")]
    public async Task<ActionResult> SendInvoice(string id)
    {
        if (string.IsNullOrEmpty(resendConfig.Value.ApiKey))
        {
            return StatusCode(500, "Setup error; missing resend api key");
        }

        var invoice = await db.Invoices
        .Where(invoice => string.Equals(id, invoice.Id))
        .Include(invoice => invoice.Customer)
        .FirstOrDefaultAsync();

        if (invoice == null)
        {
            return NotFound("Invoice with the given ID does not exist");
        }

        if (invoice.Status != Status.Pending)
        {
            return BadRequest("Invoice must be in pending state");
        }

        // send email
        IResend resend = ResendClient.Create(resendConfig.Value.ApiKey);

        var resp = await resend.EmailSendAsync(new EmailMessage()
        {
            From = "QuickPay <onboarding@resend.dev>",
            To = invoice.Customer.Email,
            Subject = "hello world",
            HtmlBody = "<p>it works!</p>",
        });
        Console.WriteLine("Email Id={0}", resp.Content);

        invoice.Status = Status.Sent;
        db.Invoices.Update(invoice);
        await db.SaveChangesAsync();

        return Ok(string.Format("Invoice sent successfully. \nEmail Id={0}", resp.Content));
    }
}