namespace digital_lc.Helpers;

public class QueryParameters
{
    public int PageNumber { get; set; } = 1; // Default to page 1
    public int PageSize { get; set; } = 10; // Default page size
    public string? SortBy { get; set; } = string.Empty; // Property to sort by
    public bool SortDescending { get; set; } = false; // Sorting direction
    public Dictionary<string, string> Filters { get; set; } = new(); // Filter key-value pairs


}

public class AdvanceQueryParameters
{

    public Dictionary<string, List<string>> OrFilters { get; set; } = new();

    public Dictionary<string, BetweenList> Betweens { get; set; } = new();
}

public class BetweenList
{

    public string? From { get; set; } = null;

    public string? To { get; set; } = null;
}