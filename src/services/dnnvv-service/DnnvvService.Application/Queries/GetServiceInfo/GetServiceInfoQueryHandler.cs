namespace DnnvvService.Application.Queries.GetServiceInfo;

public class GetServiceInfoQueryHandler
{
    public ServiceInfoDto Handle() => new(DnnvvModule.ServiceName, DnnvvModule.Schema, DateTime.UtcNow);
}
