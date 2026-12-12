
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;

namespace ChatApplication.Api.Authorization;

public class ChatApiRoleHandler : AuthorizationHandler<ChatApiRoleRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        ChatApiRoleRequirement requirement)
    {
        var resource = context.User.FindFirst("resource_access");

        if (resource == null)
            return Task.CompletedTask;
        else
        {
            using (var resourceDoc = JsonDocument.Parse(resource.Value))
            {
                if (resourceDoc.RootElement.TryGetProperty("chat-api", out _))
                {
                    var hasRole = resourceDoc.RootElement
                                .GetProperty("chat-api")
                                .GetProperty("roles")
                                .EnumerateArray()
                                .Any(e => e.GetString() == requirement.Role);

                    if (hasRole)
                        context.Succeed(requirement);
                }
            }

        }

        return Task.CompletedTask;
    }
}