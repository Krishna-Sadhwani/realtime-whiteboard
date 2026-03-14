using Whiteboard.API.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add SignalR services
builder.Services.AddSignalR();

// Add CORS to allow frontend connection
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", builder =>
    {
        builder
            .WithOrigins(
                "http://localhost:5173",  // Vite dev server default port
                "http://localhost:3000",   // Alternative React dev server port
                "http://127.0.0.1:5173",
                "http://127.0.0.1:3000",
                "https://localhost:5173",
                "https://localhost:3000",
                "https://127.0.0.1:5173",
                "https://127.0.0.1:3000"
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials(); // Important for SignalR
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enable CORS before UseHttpsRedirection
app.UseCors("AllowFrontend");

app.UseHttpsRedirection();

// Map SignalR hub
app.MapHub<DrawingHub>("/hubs/drawing");

// Root endpoint
app.MapGet("/", () => Results.Ok(new { message = "Whiteboard backend is running" }))
    .WithName("Root")
    .WithOpenApi();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }))
    .WithName("Health")
    .WithOpenApi();

app.Run();
