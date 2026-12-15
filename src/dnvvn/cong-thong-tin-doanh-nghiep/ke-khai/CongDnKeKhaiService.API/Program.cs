using CongDnKeKhaiService.API;
using CongDnKeKhaiService.API.Constants;
using netcore.Commons.Extensions;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CongDnKeKhaiModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CongDnKeKhaiModule.Roles.Prefix);
    builder.Services.AddApplicationServices(builder.Configuration);

    WebApplication app = builder.Build();
    app.UseAedApi(CongDnKeKhaiModule.ServiceName);

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "congdn-kekhai-service dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}

public partial class Program;
