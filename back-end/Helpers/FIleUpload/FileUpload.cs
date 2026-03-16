using digital_lc.Options;
using Microsoft.AspNetCore.Http;

namespace SNAP_AI.Core.Helpers.FIleUpload;

public class FileUpload : IFileUpload
{
    private readonly long _maxFileSize = 5 * 1024 * 1024; // 5 MB

    private readonly HashSet<string> _allowedMimeTypes = new HashSet<string>
    {
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-powerpoint",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "image/jpeg",
        "image/jpg",
        "image/png",
        "text/csv"
    };

    public async Task<FileMessage> SaveFile(string folderName, IFormFile file)
    {
        var response = new FileMessage();

        if (file == null || file.Length == 0)
        {
            response.Message = "No file provided.";
            return response;
        }

        if (file.Length > _maxFileSize) // 5 MB limit
        {
            response.Message = "File size exceeds the limit of 5 MB.";
            return response;
        }

        if (!_allowedMimeTypes.Contains(file.ContentType))
        {
            response.Message = "Unsupported file type.";
            return response;
        }

        // Append unique GUID
       var dcFileType = $"{Guid.NewGuid()}".ToLower();

        // Ensure target directory exists
        if (!Directory.Exists(folderName))
        {
            Directory.CreateDirectory(folderName);
        }

        var extension = Path.GetExtension(file.FileName);
        var newFileName = $"{dcFileType}{extension}";
        var filePath = Path.Combine(folderName, newFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Assuming wwwroot is the root directory for static files
        var relativePath = folderName.StartsWith("wwwroot")
            ? folderName.Substring("wwwroot".Length).TrimStart('\\', '/')
            : folderName;

        response.FileName = newFileName;
        response.FilePath = $"{relativePath}/{newFileName}";
        response.FileType = file.ContentType;
        response.Message = "File uploaded successfully.";

        return response;
    }
}
