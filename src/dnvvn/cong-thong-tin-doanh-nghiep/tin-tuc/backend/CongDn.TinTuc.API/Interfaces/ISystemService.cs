using CongDn.TinTuc.API.Models;

namespace CongDn.TinTuc.API.Interfaces;

public interface ISystemService
{
    CurrentUserDto GetCurrentUser();
    ServiceInfoDto GetServiceInfo();
}
