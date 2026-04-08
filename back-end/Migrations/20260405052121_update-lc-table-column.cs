using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace digital_lc.Migrations
{
    /// <inheritdoc />
    public partial class updatelctablecolumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_deleted",
                table: "lc_requests",
                type: "boolean",
                nullable: true,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_deleted",
                table: "lc_requests");
        }
    }
}
