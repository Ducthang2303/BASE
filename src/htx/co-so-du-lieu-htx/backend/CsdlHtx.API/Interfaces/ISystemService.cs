using CsdlHtx.API.Models;

namespace CsdlHtx.API.Interfaces;

public interface ISystemService
{
    CurrentUserDto GetCurrentUser();
    ServiceInfoDto GetServiceInfo();
}
