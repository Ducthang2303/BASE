using CongHtx.API.Constants;
using CongHtx.API.Interfaces;
using CongHtx.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using netcore.Commons.Models;

namespace CongHtx.API.Controllers;

/// <summary>API ba lớp: Controller chỉ điều phối, nghiệp vụ nằm trong service.</summary>
[ApiController]
[Route(CongHtxModule.RoutePrefix)]
public sealed class SystemController(ISystemService service) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("public/ping")]
    public ApiResponse<ServiceInfoDto> Ping()
        => ApiResponse<ServiceInfoDto>.Ok(service.GetServiceInfo());

    [HttpGet("me")]
    public ApiResponse<CurrentUserDto> Me()
        => ApiResponse<CurrentUserDto>.Ok(service.GetCurrentUser());

    [Authorize(Roles = CongHtxModule.Roles.QuanTri)]
    [HttpGet("admin/ping")]
    public ApiResponse<ServiceInfoDto> AdminPing()
        => ApiResponse<ServiceInfoDto>.Ok(service.GetServiceInfo());
}
