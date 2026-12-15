using System.Diagnostics;
using CongDn.Web.Models;
using CongDn.Web.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CongDn.Web.Controllers;

public class HomeController(CongDnGatewayClient gateway) : Controller
{
    public async Task<IActionResult> Index(CancellationToken cancellationToken)
    {
        string status;
        try
        {
            ServiceInfo info = await gateway.GetPublicServiceInfoAsync(cancellationToken);
            status = $"Đã kết nối {info.Service}";
        }
        catch
        {
            status = "API tin tức hiện chưa sẵn sàng.";
        }

        return View(new HomeViewModel(status));
    }

    [Authorize]
    public async Task<IActionResult> Account(CancellationToken cancellationToken) =>
        View(await gateway.GetCurrentUserAsync(cancellationToken));

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
