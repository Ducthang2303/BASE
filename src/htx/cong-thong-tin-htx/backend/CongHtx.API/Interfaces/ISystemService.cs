using CongHtx.API.Models;

namespace CongHtx.API.Interfaces;

public interface ISystemService
{
    CurrentUserDto GetCurrentUser();
    ServiceInfoDto GetServiceInfo();
}
