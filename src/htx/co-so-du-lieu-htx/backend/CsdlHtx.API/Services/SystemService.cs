using CsdlHtx.API.Constants;
using CsdlHtx.API.Interfaces;
using CsdlHtx.API.Models;
using netcore.Commons.Interfaces;

namespace CsdlHtx.API.Services;

public sealed class SystemService(ICurrentUser currentUser) : ISystemService
{
    public CurrentUserDto GetCurrentUser()
        => new(currentUser.UserId, currentUser.UserName, currentUser.Roles);

    public ServiceInfoDto GetServiceInfo()
        => new(CsdlHtxModule.ServiceName, CsdlHtxModule.Schema, DateTime.UtcNow);
}
