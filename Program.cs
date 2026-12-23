using System;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using IntransitiveGame.Assistant;
using IntransitiveGame.Domain;
using IntransitiveGame.Endpoints;
using IntransitiveGame.Security;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace IntransitiveGame;

public static class Program
{
    public static void Main(string[] arguments)
    {
        WebApplicationBuilder builder = WebApplication.CreateBuilder(arguments);
        ConfigureServices(builder);
        WebApplication application = builder.Build();
        ConfigurePipeline(application);
        application.Run();
    }

    private static void ConfigureServices(WebApplicationBuilder builder)
    {
        builder.Services.ConfigureHttpJsonOptions(options =>
        {
            options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
        });
        builder.Services.Configure<RouteHandlerOptions>(options =>
        {
            options.ThrowOnBadRequest = true;
        });
        builder.Services.AddHttpClient("GeminiAssistant");
        builder.Services.AddSingleton<MoveCatalogValidator>();
        builder.Services.AddSingleton<CyclicRuleEngine>();
        builder.Services.AddSingleton<RoundTokenSealer>();
        builder.Services.AddSingleton<SpentRoundRegistry>();
        builder.Services.AddSingleton<LocalRuleAssistant>();
        builder.Services.AddSingleton<HybridHelpAssistant>();
    }

    private static void ConfigurePipeline(WebApplication application)
    {
        application.UseExceptionHandler(exceptionApplication => exceptionApplication.Run(HandleUnhandledExceptionAsync));
        if (!application.Environment.IsDevelopment())
        {
            application.UseHsts();
            application.UseHttpsRedirection();
        }
        application.UseDefaultFiles();
        application.UseStaticFiles();
        GameEndpointMapper.MapRoutes(application);
    }

    private static async Task HandleUnhandledExceptionAsync(HttpContext context)
    {
        IExceptionHandlerFeature? exceptionFeature = context.Features.Get<IExceptionHandlerFeature>();
        Exception? thrownException = exceptionFeature?.Error;
        if (thrownException is BadHttpRequestException badRequestException)
        {
            context.Response.StatusCode = badRequestException.StatusCode;
            await context.Response.WriteAsJsonAsync(new { error = "Invalid request payload or parameters." });
            return;
        }
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(new { error = "An unexpected server error occurred." });
    }
}
