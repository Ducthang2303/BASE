namespace CsdlHtxService.Application.Queries.GetServiceInfo;

public class GetServiceInfoQueryHandler
{
    public ServiceInfoDto Handle() => new(CsdlHtxModule.ServiceName, CsdlHtxModule.Schema, DateTime.UtcNow);
}
