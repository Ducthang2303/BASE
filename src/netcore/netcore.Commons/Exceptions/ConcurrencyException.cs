using netcore.Commons.Exceptions;

namespace netcore.Commons.Models;

/// <summary>Bản ghi đã bị người khác sửa trong lúc mình đang sửa. Middleware trả 409.</summary>
public class ConcurrencyException : Exception
{
    public string Code { get; } = CommonErrors.Concurrency;

    public ConcurrencyException(Exception innerException)
        : base("Dữ liệu đã bị thay đổi, vui lòng tải lại.", innerException)
    {
    }
}
