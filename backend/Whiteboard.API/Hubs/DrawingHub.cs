using Microsoft.AspNetCore.SignalR;
using Whiteboard.API.Models;

namespace Whiteboard.API.Hubs;

/// <summary>
/// SignalR hub for managing real-time collaborative drawing
/// </summary>
public class DrawingHub : Hub
{
    private readonly ILogger<DrawingHub> _logger;
    // In-memory dictionary to track users per room for demo purposes
    // In production, use a database or distributed cache
    private static readonly Dictionary<string, HashSet<string>> RoomUsers = new();
    private static readonly object LockObject = new object();

    public DrawingHub(ILogger<DrawingHub> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Called when a client joins a whiteboard room
    /// </summary>
    /// <param name="roomId">The ID of the room to join</param>
    /// <param name="userName">Display name of the user</param>
    /// <returns>Task representing the asynchronous operation</returns>
    public async Task JoinRoom(string roomId, string userName)
    {
        if (string.IsNullOrWhiteSpace(roomId) || string.IsNullOrWhiteSpace(userName))
        {
            return;
        }

        // Add connection to the SignalR group (room)
        await Groups.AddToGroupAsync(Context.ConnectionId, roomId);

        // Track user in room
        lock (LockObject)
        {
            if (!RoomUsers.ContainsKey(roomId))
            {
                RoomUsers[roomId] = new HashSet<string>();
            }
            RoomUsers[roomId].Add(Context.ConnectionId);
        }

        var userCount = GetRoomUserCount(roomId);

        _logger.LogInformation(
            "User {UserName} (Connection: {ConnectionId}) joined room {RoomId}. Users in room: {UserCount}",
            userName, Context.ConnectionId, roomId, userCount);

        // Notify all users in the room that a new user joined
        await Clients.Group(roomId).SendAsync("UserJoined", new
        {
            userName,
            connectionId = Context.ConnectionId,
            userCount = userCount
        });
    }

    /// <summary>
    /// Called when a user draws on the canvas
    /// </summary>
    /// <param name="roomId">The ID of the room</param>
    /// <param name="drawingData">The drawing data to broadcast</param>
    /// <returns>Task representing the asynchronous operation</returns>
    public async Task SendDrawing(string roomId, DrawingData drawingData)
    {
        if (string.IsNullOrWhiteSpace(roomId) || drawingData == null)
        {
            return;
        }

        // Ensure the drawing data has proper user identification
        drawingData.UserId = Context.ConnectionId;

        _logger.LogDebug(
            "Drawing received from {ConnectionId} for room {RoomId}. Drawing: ({StartX}, {StartY}) -> ({EndX}, {EndY})",
            Context.ConnectionId, roomId, drawingData.StartX, drawingData.StartY, drawingData.EndX, drawingData.EndY);

        // Broadcast to ALL users in the room including the sender
        // Sending to everyone ensures all users receive all drawing updates in order
        await Clients.Group(roomId).SendAsync("DrawingReceived", drawingData);
    }

    /// <summary>
    /// Called to clear the canvas for all users in a room
    /// </summary>
    /// <param name="roomId">The ID of the room</param>
    /// <returns>Task representing the asynchronous operation</returns>
    public async Task ClearCanvas(string roomId)
    {
        if (string.IsNullOrWhiteSpace(roomId))
        {
            return;
        }

        _logger.LogInformation("Canvas cleared for room {RoomId}", roomId);

        // Broadcast clear command to all users in the room
        await Clients.Group(roomId).SendAsync("CanvasCleared");
    }

    /// <summary>
    /// Called when a client disconnects
    /// </summary>
    /// <param name="exception">Exception if connection was terminated due to error</param>
    /// <returns>Task representing the asynchronous operation</returns>
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation(
            "User disconnected: {ConnectionId}",
            Context.ConnectionId);

        if (exception != null)
        {
            _logger.LogError(exception, "Disconnection error for {ConnectionId}", Context.ConnectionId);
        }

        // Remove user from all rooms they were in
        lock (LockObject)
        {
            var roomsToCheck = RoomUsers.Keys.ToList();
            foreach (var roomId in roomsToCheck)
            {
                if (RoomUsers[roomId].Remove(Context.ConnectionId))
                {
                    var userCount = RoomUsers[roomId].Count;
                    _logger.LogInformation(
                        "User left room {RoomId}. Users remaining: {UserCount}",
                        roomId, userCount);

                    // Notify others in the room
                    Clients.Group(roomId).SendAsync("UserLeft", new
                    {
                        connectionId = Context.ConnectionId,
                        userCount = userCount
                    }).GetAwaiter().GetResult();

                    // Clean up empty rooms
                    if (RoomUsers[roomId].Count == 0)
                    {
                        RoomUsers.Remove(roomId);
                    }
                }
            }
        }

        await base.OnDisconnectedAsync(exception);
    }

    /// <summary>
    /// Helper method to get the count of users in a room
    /// </summary>
    /// <param name="roomId">The room ID</param>
    /// <returns>The number of users in the room</returns>
    private int GetRoomUserCount(string roomId)
    {
        lock (LockObject)
        {
            return RoomUsers.ContainsKey(roomId) ? RoomUsers[roomId].Count : 0;
        }
    }
}
