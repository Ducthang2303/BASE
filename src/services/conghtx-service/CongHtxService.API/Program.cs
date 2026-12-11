using AED.Infrastructure.Hosting;
using AED.Infrastructure.Persistence;
using CongHtxService.Application;
using CongHtxService.Infrastructure;
using CongHtxService.Infrastructure.Persistence;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CongHtxModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CongHtxModule.Roles.Prefix);
    builder.Services.AddApplication();
    builder.Services.AddInfrastructure(builder.Configuration);

    WebApplication app = builder.Build();

    await app.MigrateDatabaseAsync<CongHtxDbContext>(CongHtxModule.Schema);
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
