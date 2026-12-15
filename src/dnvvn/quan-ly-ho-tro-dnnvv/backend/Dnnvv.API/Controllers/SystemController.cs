using Dnnvv.API.Constants;
using Dnnvv.API.Interfaces;
using Dnnvv.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using netcore.Commons.Models;

namespace Dnnvv.API.Controllers;

/// <summary>API ba lớp: Controller chỉ điều phối, nghiệp vụ nằm trong service.</summary>
[ApiController]
[Route(DnnvvModule.RoutePrefix)]
public sealed class SystemController(ISystemService service) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("public/ping")]
    public ApiResponse<ServiceInfoDto> Ping()
        => ApiResponse<ServiceInfoDto>.Ok(service.GetServiceInfo());

    [HttpGet("me")]
    public ApiResponse<CurrentUserDto> Me()
        => ApiResponse<CurrentUserDto>.Ok(service.GetCurrentUser());

    [Authorize(Roles = DnnvvModule.Roles.QuanTri)]
    [HttpGet("admin/ping")]
    public ApiResponse<ServiceInfoDto> AdminPing()
        => ApiResponse<ServiceInfoDto>.Ok(service.GetServiceInfo());
}
