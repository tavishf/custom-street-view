namespace CustomStreetView.Api.Models;

public class PhotoInfo
{
    public string Id { get; set; } = "";
    public string FileName { get; set; } = "";
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public double? Heading { get; set; }      // compass direction camera faced
    public DateTime? TakenAt { get; set; }
    public string Url { get; set; } = "";     // served URL for the image
}