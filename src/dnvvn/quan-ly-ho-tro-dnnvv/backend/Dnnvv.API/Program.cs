using Dnnvv.API;
using Dnnvv.API.Constants;
using netcore.Commons.Extensions;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(DnnvvModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, DnnvvModule.Roles.Prefix);
    builder.Services.AddApplicationServices(builder.Configuration);

    WebApplication app = builder.Build();
    app.UseAedApi(DnnvvModule.ServiceName);

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "dnnvv-service dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}

public partial class Program;
