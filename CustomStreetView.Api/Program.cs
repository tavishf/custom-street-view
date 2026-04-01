using CustomStreetView.Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddSingleton<PhotoService>();
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:5173/", "http://localhost:5173")  // Vite dev server
     .AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
app.UseCors();
app.UseStaticFiles();  // serves wwwroot
app.MapControllers();

// Serve photos from the configured directory
var photoService = app.Services.GetRequiredService<PhotoService>();
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        photoService.GetPhotoDirectory()),
    RequestPath = "/photos"
});

app.Run();