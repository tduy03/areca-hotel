using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Areca.Business.Helper;
using Areca.Business.IService;

namespace Areca.Areas.Admin.Controllers
{
    /// <summary>
    /// Endpoint upload file (ảnh loại phòng, tiện nghi...).
    /// File được lưu vào wwwroot/uploads/{folder} và truy cập qua URL /uploads/{folder}/{filename}.
    /// </summary>
    [Authorize]
    [ApiController]
    [Route("api/admin/[controller]")]
    public class UploadController : ControllerBase
    {
        private static readonly string[] AllowedExtensions =
            { ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp",
              ".mp4", ".webm", ".mov", ".ogv",
              ".html", ".htm", ".zip" }; // .html/.htm/.zip for packaged VR360 tours

        private readonly IRoleService _roleService;
        private readonly ICurrentUserService _currentUser;
        private readonly IWebHostEnvironment _env;

        public UploadController(
            IRoleService roleService,
            ICurrentUserService currentUser,
            IWebHostEnvironment env)
        {
            _roleService = roleService;
            _currentUser = currentUser;
            _env = env;
        }

        [HttpPost("image")]
        public async Task<IActionResult> UploadImage(IFormFile file, string? folder = "rooms")
        {
            return await Save(file, folder);
        }

        [HttpPost("vr360")]
        [RequestSizeLimit(100L * 1024 * 1024 * 20)] // 20 files × 100 MB safety ceiling
        public async Task<IActionResult> UploadVr360Files(List<IFormFile> files, string? folder = "vr360")
        {
            try
            {
                await DemandAny("ROOM_TYPES_CREATE", "ROOM_TYPES_UPDATE");

                if (files == null || files.Count == 0)
                    return StatusCode(400, new { status = 400, message = "Chưa chọn file" });

                const long maxFileSize = 100L * 1024 * 1024; // 100 MB per file

                var urls = new List<string>();
                foreach (var file in files)
                {
                    if (file.Length > maxFileSize)
                        return StatusCode(400, new
                        {
                            status = 400,
                            message = $"File '{file.FileName}' vượt quá giới hạn 100 MB"
                        });

                    var url = await SaveFile(file, folder);
                    if (!string.IsNullOrEmpty(url))
                        urls.Add(url);
                }

                return Ok(new
                {
                    status = 200,
                    message = $"Upload {urls.Count} file VR360 thành công",
                    data = urls
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra khi upload" });
            }
        }

        [HttpPost("images")]
        public async Task<IActionResult> UploadImages(List<IFormFile> files, string? folder = "rooms")
        {
            try
            {
                await DemandAny("ROOM_TYPES_CREATE", "ROOM_TYPES_UPDATE", "ROOMS_CREATE", "ROOMS_UPDATE", "AMENITIES_CREATE", "AMENITIES_UPDATE");

                if (files == null || files.Count == 0)
                    return StatusCode(400, new { status = 400, message = "Chưa chọn file" });

                var urls = new List<string>();
                foreach (var file in files)
                {
                    var url = await SaveFile(file, folder);
                    if (!string.IsNullOrEmpty(url))
                        urls.Add(url);
                }

                return Ok(new
                {
                    status = 200,
                    message = "Upload ảnh thành công",
                    data = urls
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra khi upload" });
            }
        }

        private async Task<IActionResult> Save(IFormFile file, string folder)
        {
            try
            {
                await DemandAny("ROOM_TYPES_CREATE", "ROOM_TYPES_UPDATE", "ROOMS_CREATE", "ROOMS_UPDATE", "AMENITIES_CREATE", "AMENITIES_UPDATE");

                if (file == null || file.Length == 0)
                    return StatusCode(400, new { status = 400, message = "Chưa chọn file" });

                var url = await SaveFile(file, folder);

                return Ok(new
                {
                    status = 200,
                    message = "Upload ảnh thành công",
                    data = url
                });
            }
            catch (UnauthorizedAccessException)
            {
                return StatusCode(403, new { status = 403, message = "Bạn không có quyền thực hiện chức năng này" });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(400, new { status = 400, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = 500, message = "Có lỗi xảy ra khi upload" });
            }
        }

        private async Task<string> SaveFile(IFormFile file, string folder)
        {
            if (file == null || file.Length == 0)
                throw new InvalidOperationException("Chưa chọn file");

            var ext = Path.GetExtension(file.FileName)?.ToLower() ?? "";
            if (!AllowedExtensions.Contains(ext))
                throw new InvalidOperationException($"Định dạng file '{ext}' không được hỗ trợ");

            var safeFolder = string.IsNullOrWhiteSpace(folder)
                ? "rooms"
                : Path.GetFileName(folder.Trim().Trim('/'));
            var dateFolder = DateTime.UtcNow.ToString("yyyyMM");
            var relativeDir = Path.Combine("uploads", safeFolder, dateFolder);
            var absoluteDir = Path.Combine(_env.WebRootPath ?? _env.ContentRootPath, relativeDir);

            Directory.CreateDirectory(absoluteDir);

            var fileName = $"{Guid.NewGuid():N}{ext}";
            var absolutePath = Path.Combine(absoluteDir, fileName);

            await using (var stream = new FileStream(absolutePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return $"/{relativeDir.Replace('\\', '/')}/{fileName}";
        }

        private async Task DemandAny(params string[] permissions)
        {
            if (!_currentUser.UserId.HasValue)
                throw new UnauthorizedAccessException("Bạn không có quyền thực hiện chức năng này.");

            foreach (var permission in permissions)
            {
                if (await _roleService.HasPermissionAsync(_currentUser.UserId.Value, permission))
                    return;
            }

            throw new UnauthorizedAccessException("Bạn không có quyền thực hiện chức năng này.");
        }
    }
}