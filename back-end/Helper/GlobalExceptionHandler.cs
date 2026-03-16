using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics;
using System.Net;
using System.Text.Json;

namespace digital_lc.Helper;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
       HttpContext httpContext,
       Exception exception,
       CancellationToken cancellationToken)
    {
        _logger.LogError(exception, "An error occurred: {Message}", exception.Message);

        var exceptionMapping = new Dictionary<Type, HttpStatusCode>
            {
                { typeof(ArgumentException), HttpStatusCode.BadRequest },
                { typeof(ArgumentNullException), HttpStatusCode.BadRequest },
                { typeof(KeyNotFoundException), HttpStatusCode.NotFound },
                { typeof(UnauthorizedAccessException), HttpStatusCode.Unauthorized },
                { typeof(InvalidOperationException), HttpStatusCode.Conflict },
                { typeof(NotImplementedException), HttpStatusCode.NotImplemented },
                { typeof(OperationCanceledException), HttpStatusCode.RequestTimeout },
                { typeof(DbUpdateException), HttpStatusCode.InternalServerError },
                { typeof(FileNotFoundException), HttpStatusCode.InternalServerError }
            };

        var statusCode = exceptionMapping.TryGetValue(exception.GetType(), out var code)
            ? (int)code
            : (int)HttpStatusCode.InternalServerError;

        var ProblemDetails = new
        {
            Status = statusCode,
            Title = "API Error",
            Type = $"Server Error: {statusCode}",
            Errors = exception?.InnerException?.Message ?? exception?.Message,
            Instance = httpContext.Request.Path
        };

        var response = JsonSerializer.Serialize(ProblemDetails, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true
        });

        httpContext.Response.ContentType = "application/json";
        httpContext.Response.StatusCode = statusCode;
        await httpContext.Response.WriteAsync(response, cancellationToken);
        Activity.Current?.SetTag("Error", response.ToString());
        return true;
    }
}