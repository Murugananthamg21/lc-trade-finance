using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using digital_lc.Options;
using Microsoft.AspNetCore.Http;

namespace SNAP_AI.Core.Helpers.FIleUpload;

public interface IFileUpload
{
    Task<FileMessage> SaveFile(string folderName, IFormFile file);
}
