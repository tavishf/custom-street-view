using MetadataExtractor;
using MetadataExtractor.Formats.Exif;
using CustomStreetView.Api.Models;

namespace CustomStreetView.Api.Services;

public class PhotoService
{
    private readonly string _photoDirectory;
    private List<PhotoInfo>? _cache;

    public PhotoService(IConfiguration config)
    {
        _photoDirectory = config["PhotoDirectory"]
            ?? Path.Combine(AppContext.BaseDirectory, "photos");
        System.IO.Directory.CreateDirectory(_photoDirectory);
    }

    public List<PhotoInfo> GetAllPhotos()
    {
        if (_cache != null) return _cache;
        return Refresh();
    }

    public List<PhotoInfo> Refresh()
    {
        Console.WriteLine("Refreshing photo metadata cache... from directory: " + _photoDirectory);
        var extensions = new[] { ".jpg", ".jpeg", ".png", ".heic" };
        var files = System.IO.Directory.GetFiles(_photoDirectory)
            .Where(f => extensions.Contains(Path.GetExtension(f).ToLower()))
            .OrderBy(f => f)  // filename order acts as walk sequence
            .ToList();

        Console.WriteLine($"Found {files.Count} photo files.");
        var photos = new List<PhotoInfo>();
        foreach (var file in files)
        {
            Console.WriteLine("Processing file: " + file);
            var info = ExtractPhotoInfo(file);
            if (info != null) photos.Add(info);
        }

        _cache = photos;
        return photos;
    }

    private PhotoInfo? ExtractPhotoInfo(string filePath)
    {
        try
        {
            var directories = ImageMetadataReader.ReadMetadata(filePath);
            var gps = directories.OfType<GpsDirectory>().FirstOrDefault();
            Console.WriteLine($"Extracted GPS metadata for {filePath}: {gps}");
            if (gps == null) return null;

            var location = gps.GetGeoLocation();
            Console.WriteLine($"Extracted location for {filePath}: {location}");
            if (location == null || !location.HasValue) return null;
            var notNullLocation = location.GetValueOrDefault();

            var exif = directories.OfType<ExifSubIfdDirectory>().FirstOrDefault();
            DateTime? takenAt = null;
            if (exif != null && exif.TryGetDateTime(ExifDirectoryBase.TagDateTimeOriginal, out var dt))
                takenAt = dt;

            // Heading from GPS ImgDirection tag
            double? heading = null;
            if (gps.ContainsTag(GpsDirectory.TagImgDirection))
                heading = gps.GetDouble(GpsDirectory.TagImgDirection);

            var fileName = Path.GetFileName(filePath);
            return new PhotoInfo
            {
                Id = Path.GetFileNameWithoutExtension(fileName),
                FileName = fileName,
                Latitude = notNullLocation.Latitude,
                Longitude = notNullLocation.Longitude,
                Heading = heading,
                TakenAt = takenAt,
                Url = $"/photos/{Uri.EscapeDataString(fileName)}"
            };
        }
        catch
        {
            Console.WriteLine("Failed to read metadata from file: " + filePath);
            return null; // skip files that can't be read
        }
    }

    public string GetPhotoDirectory() => _photoDirectory;
}