using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace digital_lc.Migrations
{
    /// <inheritdoc />
    public partial class updatedbs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "lc_number",
                table: "lc_requests",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "lc_number",
                table: "lc_requests");
        }
    }
}
