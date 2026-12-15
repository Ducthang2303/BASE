using CongDnKeKhaiService.API.Models;

namespace CongDnKeKhaiService.API.Interfaces;

public interface ISystemService
{
    CurrentUserDto GetCurrentUser();
    ServiceInfoDto GetServiceInfo();
}
