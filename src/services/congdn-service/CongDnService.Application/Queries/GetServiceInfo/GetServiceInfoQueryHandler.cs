namespace CongDnService.Application.Queries.GetServiceInfo;

public class GetServiceInfoQueryHandler
{
    public ServiceInfoDto Handle() => new(CongDnModule.ServiceName, CongDnModule.Schema, DateTime.UtcNow);
}
