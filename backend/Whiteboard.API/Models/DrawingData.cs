namespace Whiteboard.API.Models;

/// <summary>
/// Represents a drawing stroke event on the whiteboard
/// </summary>
public class DrawingData
{
    /// <summary>
    /// Starting X coordinate of the stroke
    /// </summary>
    public float StartX { get; set; }

    /// <summary>
    /// Starting Y coordinate of the stroke
    /// </summary>
    public float StartY { get; set; }

    /// <summary>
    /// Ending X coordinate of the stroke
    /// </summary>
    public float EndX { get; set; }

    /// <summary>
    /// Ending Y coordinate of the stroke
    /// </summary>
    public float EndY { get; set; }

    /// <summary>
    /// Hex color code for the stroke (e.g., "#FF0000" for red)
    /// </summary>
    public string Color { get; set; } = "#000000";

    /// <summary>
    /// Brush thickness in pixels
    /// </summary>
    public int BrushSize { get; set; } = 2;

    /// <summary>
    /// Whether this is an eraser stroke
    /// </summary>
    public bool IsEraser { get; set; } = false;

    /// <summary>
    /// ID of the user who drew this stroke
    /// </summary>
    public string UserId { get; set; } = string.Empty;

    /// <summary>
    /// Display name of the user who drew this stroke
    /// </summary>
    public string UserName { get; set; } = string.Empty;

    /// <summary>
    /// Timestamp when the stroke was created
    /// </summary>
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
