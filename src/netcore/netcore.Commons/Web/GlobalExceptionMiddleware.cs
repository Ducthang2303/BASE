using netcore.Commons.Utils;
using netcore.Commons.Models;
using netcore.Commons.Exceptions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;

namespace netcore.Commons.Web;

/// <summary>Exception chưa bắt → vỏ ApiResponse. Không lộ chi tiết lỗi ra client, chỉ ghi log.</summary>
public sealed class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex) when (!context.Response.HasStarted)
        {
            if (ex is ConcurrencyException concurrency)
            {
                await ApiResponseWriter.WriteAsync(context, StatusCodes.Status409Conflict, concurrency.Code, concurrency.Message);
                return;
            }

            if (OracleUniqueConstraintHelper.IsDuplicateKeyViolation(ex, out string constraint))
            {
                logger.LogWarning("Trùng khóa {Constraint} tại {Path}", constraint, context.Request.Path);
                await ApiResponseWriter.WriteAsync(context, StatusCodes.Status409Conflict, CommonErrors.DuplicateKey,
                    "Dữ liệu bị trùng với một bản ghi đã tồn tại.");
                return;
            }

            logger.LogError(ex, "Lỗi không xử lý tại {Path}", context.Request.Path);
            await ApiResponseWriter.WriteAsync(context, StatusCodes.Status500InternalServerError, CommonErrors.Internal,
                "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.");
        }
    }
}
