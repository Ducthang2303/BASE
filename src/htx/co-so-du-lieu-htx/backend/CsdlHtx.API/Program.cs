using CsdlHtx.API;
using CsdlHtx.API.Constants;
using netcore.Commons.Extensions;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CsdlHtxModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CsdlHtxModule.Roles.Prefix);
    builder.Services.AddApplicationServices(builder.Configuration);

    WebApplication app = builder.Build();
    app.UseAedApi(CsdlHtxModule.ServiceName);

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "csdlhtx-service dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}

public partial class Program;
