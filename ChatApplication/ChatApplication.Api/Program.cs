
using ChatApplication.Api.Authorization;
using ChatApplication.Api.Middleware;
using ChatApplication.Api.Persistence;
using ChatApplication.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace ChatApplication.Api;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        // Add services to the container.

        builder.Services.AddControllers();
        // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
        builder.Services.AddOpenApi();
        builder.Services.AddDbContext<ChatApplicationDbContext>(builderOptions =>
        {
            builderOptions.UseSqlServer(builder.Configuration.GetConnectionString("chatappdb"));
        });
        builder.Services.AddScoped<ConversationService>();
        builder.Services.AddSingleton<ExceptionHandlerMiddleware>();
        builder.Services.AddCors(options =>
        {
            options.AddDefaultPolicy(pb =>
            {
                pb.AllowAnyHeader()
                .AllowAnyMethod()
                .AllowAnyOrigin();
            });
        });
        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.Authority = "http://localhost:8080/realms/chatapp";
            options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
            options.TokenValidationParameters.ValidAudience = "chat-api";
        });
        builder.Services.AddSingleton<IAuthorizationHandler, ChatApiRoleHandler>();
        builder.Services.AddAuthorization(configure =>
        {
            configure.AddPolicy("ChatUserOnly", configurePolicy =>
            {
                configurePolicy.RequireAuthenticatedUser();
                configurePolicy.AddRequirements(new ChatApiRoleRequirement("chat-user"));
            });
        });

        var app = builder.Build();

        // Configure the HTTP request pipeline.
        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();
        }

        if (!app.Environment.IsDevelopment())
            app.UseHttpsRedirection();

        app.UseCors();
        app.UseMiddleware<ExceptionHandlerMiddleware>();
        app.UseAuthentication();
        app.UseAuthorization();

        app.MapControllers()
        .RequireAuthorization();

        using (var scope = app.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<ChatApplicationDbContext>();
            if (app.Environment.IsDevelopment())
            {
                await dbContext.Database.MigrateAsync();
                //ChatDbSeeder.SeedAsync(dbContext).GetAwaiter().GetResult();
            }
        }

        app.Run();
    }
}
