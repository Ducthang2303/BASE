using CongHtx.API.Constants;
using CongHtx.API.Interfaces;
using CongHtx.API.Models;
using netcore.Commons.Interfaces;

namespace CongHtx.API.Services;

public sealed class SystemService(ICurrentUser currentUser) : ISystemService
{
    public CurrentUserDto GetCurrentUser()
        => new(currentUser.UserId, currentUser.UserName, currentUser.Roles);

    public ServiceInfoDto GetServiceInfo()
        => new(CongHtxModule.ServiceName, CongHtxModule.Schema, DateTime.UtcNow);
}
