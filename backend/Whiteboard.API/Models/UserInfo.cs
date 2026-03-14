namespace Whiteboard.API.Models;

/// <summary>
/// Represents a user connected to a whiteboard room
/// </summary>
public class UserInfo
{
    /// <summary>
    /// Unique identifier for the connection
    /// </summary>
    public string ConnectionId { get; set; } = string.Empty;

    /// <summary>
    /// Display name chosen by the user
    /// </summary>
    public string UserName { get; set; } = string.Empty;

    /// <summary>
    /// Room ID where the user is connected
    /// </summary>
    public string RoomId { get; set; } = string.Empty;

    /// <summary>
    /// Timestamp when the user joined
    /// </summary>
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
}
