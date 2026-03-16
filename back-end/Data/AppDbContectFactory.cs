using Microsoft.EntityFrameworkCore.Design;
using Microsoft.EntityFrameworkCore;

namespace digital_lc.Data;

public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var basePath = Path.Combine(Directory.GetCurrentDirectory());
        var configuration = new ConfigurationBuilder()
            .SetBasePath(basePath) // Ensure correct path
            .AddJsonFile("appsettings.json") // Read connection string
            .Build();


        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        var connectionString = configuration.GetConnectionString("DBContext");

        optionsBuilder.UseNpgsql(connectionString); // Use PostgreSQL

        return new AppDbContext(optionsBuilder.Options);
    }
}
