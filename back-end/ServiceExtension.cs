using digital_lc.Data;
using digital_lc.Data.Repository;
using digital_lc.Options;
using digital_lc.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using SNAP_AI.Core.Helpers.FIleUpload;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.ResponseCompression;
using System.IO.Compression;

namespace digital_lc;


public static class ServiceExtension
{

    #region System Services

    public static void AddSystemServices(this WebApplicationBuilder builder)
    {
        var services = builder.Services;

        services.AddMemoryCache();

        services.AddResponseCompression(options =>
        {
            options.EnableForHttps = true;
            options.Providers.Add<BrotliCompressionProvider>();
            options.Providers.Add<GzipCompressionProvider>();
        });

        services.Configure<BrotliCompressionProviderOptions>(options =>
        {
            options.Level = CompressionLevel.Fastest;
        });

        services.Configure<GzipCompressionProviderOptions>(options =>
        {
            options.Level = CompressionLevel.Fastest;
        });

        services.AddControllers()
              .AddNewtonsoftJson(options =>
              {
                  options.SerializerSettings.ReferenceLoopHandling = Newtonsoft.Json.ReferenceLoopHandling.Ignore;
                  options.SerializerSettings.Converters.Add(new Newtonsoft.Json.Converters.StringEnumConverter());
              })
            .ConfigureApiBehaviorOptions(options =>
            {
                options.InvalidModelStateResponseFactory = context =>
                {
                    var errorMessages = context.ModelState
                        .Where(ms => ms.Value.Errors.Any())
                        .SelectMany(ms => ms.Value.Errors)
                        .Select(error => error.ErrorMessage)
                        .ToList();

                    return new BadRequestObjectResult(new
                    {
                        statusCode = 400,
                        message = errorMessages.Any() ? errorMessages : new List<string> { "Validation failed" }
                    });
                };
            });


        // swagger Ai
        services.AddSwaggerGen(s =>
        {
            s.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = builder.Configuration["AppSettings:Title"],
                Version = builder.Configuration["AppSettings:Version"]
            });
            s.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
            {
                Name = "Authorization",
                Type = SecuritySchemeType.ApiKey,
                Scheme = "Bearer",
                BearerFormat = "JWT",
                In = ParameterLocation.Header,
                Description = "JWT Authorization header using the Bearer scheme."
            });

            s.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                   {
                          new OpenApiSecurityScheme
                            {
                                Reference = new OpenApiReference
                                {
                                    Type = ReferenceType.SecurityScheme,
                                    Id = "Bearer"
                                }
                            },
                            new string[] {}

                    }
                });
        });

        services.AddCors(options =>
        {
            options.AddPolicy("AllowAllOrigins", policy =>
            {
                policy.AllowAnyOrigin()
                      .AllowAnyMethod()
                      .AllowAnyHeader();
            });
        });


        services.Configure<BrotliCompressionProviderOptions>(options =>
        {
            options.Level = System.IO.Compression.CompressionLevel.Fastest;
        });
        services.Configure<GzipCompressionProviderOptions>(options =>
        {
            options.Level = System.IO.Compression.CompressionLevel.Fastest;
        });

        // Configure Jwt 
        var TokenSettings = builder.Configuration.GetSection(nameof(JwtTokenSettings));
        services.Configure<JwtTokenSettings>(TokenSettings);

        var appSettings = TokenSettings.Get<JwtTokenSettings>();
        var key = Encoding.ASCII.GetBytes(appSettings.Secret);


        services.AddAuthentication(a =>
        {
            a.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            a.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        }).AddJwtBearer(x =>
        {
            x.RequireHttpsMetadata = false;
            x.SaveToken = true;
            x.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = true,
                ValidIssuer = appSettings.Issuer,
                ValidateAudience = true,
                ValidAudiences = new[] { appSettings.Audience },
                ValidateLifetime = true,
            };
            x.Events = new JwtBearerEvents
            {
                OnChallenge = context =>  // 401 Error Handling
                {
                    context.HandleResponse();
                    context.Response.StatusCode = 401;
                    context.Response.ContentType = "application/json";
                    var result = JsonSerializer.Serialize(new { ststuaCode = context.Response.StatusCode, message = "Access denied. Please provide a valid token.", didError = true });
                    return context.Response.WriteAsync(result);
                },
                OnForbidden = context =>
                {
                    context.Response.StatusCode = 403;
                    context.Response.ContentType = "application/json";
                    var result = JsonSerializer.Serialize(new { ststuaCode = context.Response.StatusCode, message = "forbidden !", didError = true });
                    return context.Response.WriteAsync(result);
                }
            };
        });
    }

    #endregion

    #region Application Services

    public static void AddAppServices(this WebApplicationBuilder builder)
    {

        var services = builder.Services;

        var connectionString = builder.Configuration.GetConnectionString("DBContext");

        services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString, sqloptions =>
        {
            sqloptions.EnableRetryOnFailure();
        }));

        services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
        services.AddScoped<IFileUpload, FileUpload>();
        services.AddScoped<ICurrentUser, CurrentUser>();
    }
    #endregion

    // DB Initializer

    public static void DBInitialize(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        dbContext.Database.Migrate();
    }
}

