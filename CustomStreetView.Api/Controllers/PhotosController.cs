using Microsoft.AspNetCore.Mvc;
using CustomStreetView.Api.Services;
using CustomStreetView.Api.Models;

namespace CustomStreetView.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PhotosController : ControllerBase
{
    private readonly PhotoService _photoService;

    public PhotosController(PhotoService photoService)
    {
        _photoService = photoService;
    }

    // All photos with metadata
    [HttpGet]
    public ActionResult<List<PhotoInfo>> GetAll() =>
        _photoService.GetAllPhotos();

    // Nearest photos to a lat/lng (for clicking on the map)
    [HttpGet("nearby")]
    public ActionResult<List<PhotoInfo>> GetNearby(
        [FromQuery] double lat,
        [FromQuery] double lng,
        [FromQuery] double radiusMeters = 50,
        [FromQuery] int max = 5)
    {
        var all = _photoService.GetAllPhotos();
        var nearby = all
            .Select(p => new { Photo = p, Dist = HaversineMeters(lat, lng, p.Latitude, p.Longitude) })
            .Where(x => x.Dist <= radiusMeters)
            .OrderBy(x => x.Dist)
            .Take(max)
            .Select(x => x.Photo)
            .ToList();
        return nearby;
    }

    // Force re-scan the photos directory
    [HttpPost("refresh")]
    public ActionResult<List<PhotoInfo>> Refresh() =>
        _photoService.Refresh();

    private static double HaversineMeters(double lat1, double lng1, double lat2, double lng2)
    {
        const double R = 6371000;
        var dLat = (lat2 - lat1) * Math.PI / 180;
        var dLng = (lng2 - lng1) * Math.PI / 180;
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(lat1 * Math.PI / 180) * Math.Cos(lat2 * Math.PI / 180) *
                Math.Sin(dLng / 2) * Math.Sin(dLng / 2);
        return R * 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
    }
}