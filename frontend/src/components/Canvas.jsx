import React, { useRef, useEffect, useState, useCallback } from 'react';
import '../styles/Canvas.css';

export const Canvas = ({ onDraw, onClearCanvas, signalR }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState(null);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState('pen');
  const [lastX, setLastX] = useState(0);
  const [lastY, setLastY] = useState(0);
  const localDrawingRef = useRef(new Set());

  // 1. Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth - 300;
      canvas.height = window.innerHeight - 100;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      setContext(ctx);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setContext(ctx);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // 2. drawLine — defined BEFORE the SignalR useEffect
  const drawLine = useCallback((fromX, fromY, toX, toY, drawColor, drawBrushSize, isEraser) => {
    if (!context) return;

    context.beginPath();
    context.moveTo(fromX, fromY);
    context.lineTo(toX, toY);
    context.lineWidth = drawBrushSize;
    context.lineCap = 'round';
    context.lineJoin = 'round';

    if (isEraser) {
      context.clearRect(fromX, fromY, drawBrushSize, drawBrushSize);
      context.clearRect(toX, toY, drawBrushSize, drawBrushSize);
      context.globalCompositeOperation = 'destination-out';
      context.stroke();
      context.globalCompositeOperation = 'source-over';
    } else {
      context.strokeStyle = drawColor;
      context.stroke();
    }
  }, [context]);

  // 3. clearCanvasLocal — defined BEFORE the SignalR useEffect
  const clearCanvasLocal = useCallback(() => {
    if (!context || !canvasRef.current) return;
    const canvas = canvasRef.current;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }, [context]);

  // 4. SignalR useEffect — drawLine and clearCanvasLocal are now available above
  useEffect(() => {
    if (!signalR || !context) return;

    const handleDrawingReceived = (drawingData) => {
      if (drawingData.isLocalDraw) {
        delete drawingData.isLocalDraw;
        return;
      }
      drawLine(
        drawingData.startX,
        drawingData.startY,
        drawingData.endX,
        drawingData.endY,
        drawingData.color,
        drawingData.brushSize,
        drawingData.isEraser
      );
    };

    const handleCanvasCleared = () => {
      clearCanvasLocal();
    };

    signalR.on('DrawingReceived', handleDrawingReceived);
    signalR.on('CanvasCleared', handleCanvasCleared);

    return () => {
      signalR.off('DrawingReceived');
      signalR.off('CanvasCleared');
    };
  }, [signalR, context, drawLine, clearCanvasLocal]);

  /**
   * Handle mouse down event
   */
  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setLastX(x);
    setLastY(y);
  };

  /**
   * Handle mouse move event
   */
  const handleMouseMove = (e) => {
    if (!isDrawing || !context) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    drawLine(lastX, lastY, x, y, color, brushSize, tool === 'eraser');

    if (onDraw) {
      const drawingData = {
        startX: lastX,
        startY: lastY,
        endX: x,
        endY: y,
        color: tool === 'eraser' ? '#ffffff' : color,
        brushSize,
        isEraser: tool === 'eraser',
        isLocalDraw: true,
      };

      const drawingKey = `${lastX}-${lastY}-${x}-${y}`;
      localDrawingRef.current.add(drawingKey);

      onDraw(drawingData);
    }

    setLastX(x);
    setLastY(y);
  };

  /**
   * Handle mouse up event
   */
  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  /**
   * Handle touch events for mobile support
   */
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    setIsDrawing(true);
    setLastX(x);
    setLastY(y);
  };

  const handleTouchMove = (e) => {
    if (!isDrawing || !context) return;

    e.preventDefault();
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    drawLine(lastX, lastY, x, y, color, brushSize, tool === 'eraser');

    if (onDraw) {
      const drawingData = {
        startX: lastX,
        startY: lastY,
        endX: x,
        endY: y,
        color: tool === 'eraser' ? '#ffffff' : color,
        brushSize,
        isEraser: tool === 'eraser',
        isLocalDraw: true,
      };

      const drawingKey = `${lastX}-${lastY}-${x}-${y}`;
      localDrawingRef.current.add(drawingKey);

      onDraw(drawingData);
    }

    setLastX(x);
    setLastY(y);
  };

  const handleTouchEnd = () => {
    setIsDrawing(false);
  };

  return (
    <div className="canvas-container">
      <div className="toolbar">
        <div className="toolbar-section">
          <h3>Tools</h3>

          <div className="tool-button-group">
            <button
              className={`tool-button ${tool === 'pen' ? 'active' : ''}`}
              onClick={() => setTool('pen')}
              title="Pen Tool"
            >
              ✏️ Pen
            </button>
            <button
              className={`tool-button ${tool === 'eraser' ? 'active' : ''}`}
              onClick={() => setTool('eraser')}
              title="Eraser Tool"
            >
              🧹 Eraser
            </button>
          </div>
        </div>

        <div className="toolbar-section">
          <h3>Color</h3>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="color-picker"
            disabled={tool === 'eraser'}
            title="Select drawing color"
          />
        </div>

        <div className="toolbar-section">
          <h3>Brush Size</h3>
          <input
            type="range"
            min="1"
            max="50"
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            className="brush-size-slider"
            title="Adjust brush size"
          />
          <span className="brush-size-value">{brushSize}px</span>
        </div>

        <div className="toolbar-section">
          <h3>Actions</h3>
          <button
            className="clear-button"
            onClick={() => {
              clearCanvasLocal();
              if (onClearCanvas) {
                onClearCanvas();
              }
            }}
            title="Clear entire canvas"
          >
            🗑️ Clear Canvas
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="drawing-canvas"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
    </div>
  );
};