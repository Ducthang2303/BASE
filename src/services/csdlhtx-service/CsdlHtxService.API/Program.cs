using AED.Infrastructure.Hosting;
using AED.Infrastructure.Persistence;
using CsdlHtxService.Application;
using CsdlHtxService.Infrastructure;
using CsdlHtxService.Infrastructure.Persistence;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CsdlHtxModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CsdlHtxModule.Roles.Prefix);
    builder.Services.AddApplication();
    builder.Services.AddInfrastructure(builder.Configuration);

    WebApplication app = builder.Build();

    await app.MigrateDatabaseAsync<CsdlHtxDbContext>(CsdlHtxModule.Schema);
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
