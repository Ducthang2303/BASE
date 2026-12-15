using CongHtx.API;
using CongHtx.API.Constants;
using netcore.Commons.Extensions;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CongHtxModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CongHtxModule.Roles.Prefix);
    builder.Services.AddApplicationServices(builder.Configuration);

    WebApplication app = builder.Build();
    app.UseAedApi(CongHtxModule.ServiceName);

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "conghtx-service dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}

public partial class Program;
