using api.Domain;
using api.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CustomersController(CustomerDb db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Customer>>> GetAll()
    {
        return await db.Customers.ToListAsync();
    }


    [HttpGet("{id}")]
    public async Task<ActionResult<Customer>> Get(string id)
    {
        var customer = await db.Customers.FindAsync(id);
        if (customer == null)
        {
            return NotFound();
        }
        return Ok(customer);
    }


    [HttpPost]
    public async Task<ActionResult> Create(CreateCustomerDto dto)
    {
        // explicitly set id
        var customer = new Customer
        {
            Id = Guid.NewGuid().ToString(),
            Name = dto.Name,
            Email = dto.Email,
            CreatedAt = DateTime.Now
        };
        db.Customers.Add(customer);
        await db.SaveChangesAsync();

        return Created($"/customers/{customer.Id}", customer);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> Update(string id, Customer updatedCustomer)
    {
        if (!string.Equals(id, updatedCustomer.Id, StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest("Mismatched Ids");
        }

        db.Customers.Update(updatedCustomer);
        await db.SaveChangesAsync();
        return Accepted();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        // TODO: decide if deletion is either cascaded or left with null
        var entity = await db.Customers.FindAsync(id);
        if (entity != null)
        {
            db.Customers.Remove(entity);
            await db.SaveChangesAsync();
        }
        return Ok();
    }
}