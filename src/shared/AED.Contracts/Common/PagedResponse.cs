namespace AED.Contracts.Common;

public record PagedResponse<T>(
    IReadOnlyList<T> Data,
    int Total,
    int Page,
    int PageSize
)
{
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling((double)Total / PageSize) : 0;
}
