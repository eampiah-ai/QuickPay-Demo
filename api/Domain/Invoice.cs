namespace api.Domain;

public enum Status
{
    Pending,
    Sent,
    Paid,
    Overdue
}

public class Invoice
{
    public string Id { get; set; }
    public Customer Customer { get; set; }
    public int AmountCents => LineItems.Select(item => item.AmountCents).Sum();
    public Status Status { get; set; }
    public string Description { get; set; }
    public DateTime DueDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.Now;
    public DateTime? UpdatedAt { get; set; }
    public string PublicId { get; set; }
    public List<LineItem> LineItems { get; set; } = [];
}

public class LineItem()
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public int AmountCents { get; set; }
}

public record CreateInvoiceDto(string CustomerId, string? Description, DateTime DueDate);

public record InvoiceDto(string Id, string CustomerId, int AmountCents, string? Description, DateTime DueDate, string PublicId, string Status, List<LineItem> LineItems);