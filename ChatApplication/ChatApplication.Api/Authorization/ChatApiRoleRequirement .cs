using Microsoft.AspNetCore.Authorization;

namespace ChatApplication.Api.Authorization;

public class ChatApiRoleRequirement : IAuthorizationRequirement
{
    public string Role { get; }

    public ChatApiRoleRequirement(string role)
    {
        Role = role;
    }
}