using CongDn.TinTuc.API.Constants;
using CongDn.TinTuc.API.Interfaces;
using CongDn.TinTuc.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using netcore.Commons.Models;

namespace CongDn.TinTuc.API.Controllers;

/// <summary>API ba lớp: Controller chỉ điều phối, nghiệp vụ nằm trong service.</summary>
[ApiController]
[Route(CongDnTinTucModule.RoutePrefix)]
public sealed class SystemController(ISystemService service) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("public/ping")]
    public ApiResponse<ServiceInfoDto> Ping()
        => ApiResponse<ServiceInfoDto>.Ok(service.GetServiceInfo());

    [HttpGet("me")]
    public ApiResponse<CurrentUserDto> Me()
        => ApiResponse<CurrentUserDto>.Ok(service.GetCurrentUser());

    [Authorize(Roles = CongDnTinTucModule.Roles.KiemDuyet)]
    [HttpGet("admin/ping")]
    public ApiResponse<ServiceInfoDto> AdminPing()
        => ApiResponse<ServiceInfoDto>.Ok(service.GetServiceInfo());
}
