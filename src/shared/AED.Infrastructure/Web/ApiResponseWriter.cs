using System.Text.Encodings.Web;
using System.Text.Json;
using AED.Contracts.Common;
using Microsoft.AspNetCore.Http;

namespace AED.Infrastructure.Web;

/// <summary>Ghi response lỗi theo vỏ ApiResponse từ middleware (ngoài MVC).</summary>
public static class ApiResponseWriter
{
    /// <summary>Giống JSON của MVC: camelCase, không escape tiếng Việt.</summary>
    public static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    public static Task WriteAsync(HttpContext context, int statusCode, string code, string message)
    {
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json; charset=utf-8";
        return context.Response.WriteAsync(
            JsonSerializer.Serialize(ApiResponse<object>.Fail(code, message), JsonOptions));
    }
}
