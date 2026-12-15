using CongDnKeKhaiService.API.Constants;
using CongDnKeKhaiService.API.Interfaces;
using CongDnKeKhaiService.API.Models;
using netcore.Commons.Interfaces;

namespace CongDnKeKhaiService.API.Services;

public sealed class SystemService(ICurrentUser currentUser) : ISystemService
{
    public CurrentUserDto GetCurrentUser()
        => new(currentUser.UserId, currentUser.UserName, currentUser.Roles);

    public ServiceInfoDto GetServiceInfo()
        => new(CongDnKeKhaiModule.ServiceName, CongDnKeKhaiModule.Schema, DateTime.UtcNow);
}
