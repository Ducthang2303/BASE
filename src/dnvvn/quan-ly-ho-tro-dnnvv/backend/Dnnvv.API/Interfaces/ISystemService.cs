using Dnnvv.API.Models;

namespace Dnnvv.API.Interfaces;

public interface ISystemService
{
    CurrentUserDto GetCurrentUser();
    ServiceInfoDto GetServiceInfo();
}
