using System.Text.Json;
using netcore.Commons.Models;
using netcore.Commons.Exceptions;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace netcore.Commons.Web;

/// <summary>
/// Chạy FluentValidation cho mọi tham số action có validator đăng ký (IValidator&lt;T&gt;).
/// Sai → 400, data là { tênTrường: [lỗi...] }.
/// </summary>
public sealed class ValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        foreach (object? argument in context.ActionArguments.Values)
        {
            if (argument is null
                || context.HttpContext.RequestServices.GetService(
                    typeof(IValidator<>).MakeGenericType(argument.GetType())) is not IValidator validator)
            {
                continue;
            }

            FluentValidation.Results.ValidationResult result = await validator.ValidateAsync(
                new ValidationContext<object>(argument), context.HttpContext.RequestAborted);

            if (!result.IsValid)
            {
                // Khóa theo camelCase như JSON của request (MaSoThue → maSoThue, DiaChi.Tinh → diaChi.tinh).
                context.Result = Invalid(result.ToDictionary().ToDictionary(
                    entry => string.Join('.', entry.Key.Split('.').Select(JsonNamingPolicy.CamelCase.ConvertName)),
                    entry => entry.Value));
                return;
            }
        }

        await next();
    }

    public static BadRequestObjectResult Invalid(IDictionary<string, string[]> errors)
        => new(new ApiResponse<IDictionary<string, string[]>>(false, errors, "Dữ liệu không hợp lệ.", CommonErrors.Validation));
}
