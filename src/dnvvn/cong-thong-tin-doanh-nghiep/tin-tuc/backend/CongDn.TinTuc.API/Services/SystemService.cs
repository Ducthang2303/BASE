using CongDn.TinTuc.API.Constants;
using CongDn.TinTuc.API.Interfaces;
using CongDn.TinTuc.API.Models;
using netcore.Commons.Interfaces;

namespace CongDn.TinTuc.API.Services;

public sealed class SystemService(ICurrentUser currentUser) : ISystemService
{
    public CurrentUserDto GetCurrentUser()
        => new(currentUser.UserId, currentUser.UserName, currentUser.Roles);

    public ServiceInfoDto GetServiceInfo()
        => new(CongDnTinTucModule.ServiceName, CongDnTinTucModule.Schema, DateTime.UtcNow);
}
