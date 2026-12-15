using Dnnvv.API.Constants;
using Dnnvv.API.Interfaces;
using Dnnvv.API.Models;
using netcore.Commons.Interfaces;

namespace Dnnvv.API.Services;

public sealed class SystemService(ICurrentUser currentUser) : ISystemService
{
    public CurrentUserDto GetCurrentUser()
        => new(currentUser.UserId, currentUser.UserName, currentUser.Roles);

    public ServiceInfoDto GetServiceInfo()
        => new(DnnvvModule.ServiceName, DnnvvModule.Schema, DateTime.UtcNow);
}
