namespace CongHtxService.Application.Queries.GetServiceInfo;

public class GetServiceInfoQueryHandler
{
    public ServiceInfoDto Handle() => new(CongHtxModule.ServiceName, CongHtxModule.Schema, DateTime.UtcNow);
}
