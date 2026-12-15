namespace netcore.Commons.Models;

public record PagedResponse<T>(
    IReadOnlyList<T> Data,
    int Total,
    int Page,
    int PageSize
)
{
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling((double)Total / PageSize) : 0;
}
