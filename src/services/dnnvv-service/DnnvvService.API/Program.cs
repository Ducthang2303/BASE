using AED.Infrastructure.Hosting;
using AED.Infrastructure.Persistence;
using DnnvvService.Application;
using DnnvvService.Infrastructure;
using DnnvvService.Infrastructure.Persistence;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(DnnvvModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, DnnvvModule.Roles.Prefix);
    builder.Services.AddApplication();
    builder.Services.AddInfrastructure(builder.Configuration);

    WebApplication app = builder.Build();

    await app.MigrateDatabaseAsync<DnnvvDbContext>(DnnvvModule.Schema);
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
