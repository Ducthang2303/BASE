using AED.Contracts.Common;
using CongDnService.Application;
using CongDnService.Application.Queries.GetCurrentUser;
using CongDnService.Application.Queries.GetServiceInfo;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CongDnService.API.Controllers;

/// <summary>Endpoint mẫu cho 3 mức truy cập: công khai, đã đăng nhập, theo vai trò.</summary>
[ApiController]
[Route(CongDnModule.RoutePrefix)]
public class SystemController : ControllerBase
{
    /// <summary>Không cần token. Gateway mở /api/v1/congdn/public/** cho anonymous.</summary>
    [AllowAnonymous]
    [HttpGet("public/ping")]
    public ApiResponse<ServiceInfoDto> Ping([FromServices] GetServiceInfoQueryHandler handler)
        => ApiResponse<ServiceInfoDto>.Ok(handler.Handle());

    /// <summary>Cần token hợp lệ và quyền truy cập phần mềm này (role "congdn:*") — mặc định của mọi endpoint.</summary>
    [HttpGet("me")]
    public ApiResponse<CurrentUserDto> Me([FromServices] GetCurrentUserQueryHandler handler)
        => ApiResponse<CurrentUserDto>.Ok(handler.Handle());

    /// <summary>Chỉ Quản trị hệ thống của phần mềm này (role "congdn:quan-tri").</summary>
    [Authorize(Roles = CongDnModule.Roles.QuanTri)]
    [HttpGet("admin/ping")]
    public ApiResponse<ServiceInfoDto> AdminPing([FromServices] GetServiceInfoQueryHandler handler)
        => ApiResponse<ServiceInfoDto>.Ok(handler.Handle());
}
