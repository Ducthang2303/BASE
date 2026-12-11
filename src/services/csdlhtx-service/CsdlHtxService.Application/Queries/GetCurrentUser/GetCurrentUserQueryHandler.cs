using AED.Contracts.Interfaces;

namespace CsdlHtxService.Application.Queries.GetCurrentUser;

public class GetCurrentUserQueryHandler(ICurrentUser currentUser)
{
    public CurrentUserDto Handle() => new(currentUser.UserId, currentUser.UserName, currentUser.Roles);
}
