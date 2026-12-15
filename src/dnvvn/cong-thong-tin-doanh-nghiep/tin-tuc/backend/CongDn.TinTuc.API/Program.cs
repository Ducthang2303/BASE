using CongDn.TinTuc.API;
using CongDn.TinTuc.API.Constants;
using netcore.Commons.Extensions;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CongDnTinTucModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CongDnTinTucModule.Roles.Prefix);
    builder.Services.AddApplicationServices(builder.Configuration);

    WebApplication app = builder.Build();
    app.UseAedApi(CongDnTinTucModule.ServiceName);

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "congdn-tintuc-service dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}

public partial class Program;
