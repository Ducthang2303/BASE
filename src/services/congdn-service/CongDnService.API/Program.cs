using AED.Infrastructure.Hosting;
using AED.Infrastructure.Persistence;
using CongDnService.Application;
using CongDnService.Infrastructure;
using CongDnService.Infrastructure.Persistence;
using Serilog;

Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateBootstrapLogger();

try
{
    WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
    builder.AddAedSerilog(CongDnModule.ServiceName);

    builder.Services.AddAedApi(builder.Configuration, CongDnModule.Roles.Prefix);
    builder.Services.AddApplication();
    builder.Services.AddInfrastructure(builder.Configuration);

    WebApplication app = builder.Build();

    await app.MigrateDatabaseAsync<CongDnDbContext>(CongDnModule.Schema);
    app.UseAedApi(CongDnModule.ServiceName);

    await app.RunAsync();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "congdn-service dừng do lỗi");
}
finally
{
    await Log.CloseAndFlushAsync();
}

public partial class Program;
