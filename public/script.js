// Canvas setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Resize canvas to fill window
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// UI elements
const colorPicker = document.getElementById('colorPicker');
const brushSize = document.getElementById('brushSize');
const sizeValue = document.getElementById('sizeValue');
const clearBtn = document.getElementById('clearBtn');

// Drawing state
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let lastEmitTime = 0;
const EMIT_THROTTLE_MS = 15; // Throttle socket emissions

// Update brush size display
brushSize.addEventListener('change', (e) => {
  sizeValue.textContent = e.target.value;
});

brushSize.addEventListener('input', (e) => {
  sizeValue.textContent = e.target.value;
});

// Clear canvas button
clearBtn.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  socket.emit('clear');
});

// Mouse events for drawing
canvas.addEventListener('mousedown', (e) => {
  isDrawing = true;
  const rect = canvas.getBoundingClientRect();
  lastX = e.clientX - rect.left;
  lastY = e.clientY - rect.top;
});

canvas.addEventListener('mousemove', (e) => {
  if (!isDrawing) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // Draw locally immediately
  drawLine(lastX, lastY, x, y, colorPicker.value, brushSize.value);

  // Throttle socket emissions
  const now = Date.now();
  if (now - lastEmitTime >= EMIT_THROTTLE_MS) {
    socket.emit('draw', {
      x0: lastX,
      y0: lastY,
      x1: x,
      y1: y,
      color: colorPicker.value,
      size: brushSize.value
    });
    lastEmitTime = now;
  }

  lastX = x;
  lastY = y;
});

canvas.addEventListener('mouseup', () => {
  isDrawing = false;
});

canvas.addEventListener('mouseleave', () => {
  isDrawing = false;
});

// Touch events for mobile/tablet support
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  isDrawing = true;
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches[0];
  lastX = touch.clientX - rect.left;
  lastY = touch.clientY - rect.top;
});

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (!isDrawing) return;

  const rect = canvas.getBoundingClientRect();
  const touch = e.touches[0];
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;

  drawLine(lastX, lastY, x, y, colorPicker.value, brushSize.value);

  const now = Date.now();
  if (now - lastEmitTime >= EMIT_THROTTLE_MS) {
    socket.emit('draw', {
      x0: lastX,
      y0: lastY,
      x1: x,
      y1: y,
      color: colorPicker.value,
      size: brushSize.value
    });
    lastEmitTime = now;
  }

  lastX = x;
  lastY = y;
});

canvas.addEventListener('touchend', () => {
  isDrawing = false;
});

// Draw function
function drawLine(x0, y0, x1, y1, color, size) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.closePath();
}

// Socket.io setup
const socket = io();

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('draw', (data) => {
  // Draw strokes from other users
  drawLine(data.x0, data.y0, data.x1, data.y1, data.color, data.size);
});

socket.on('clear', () => {
  // Clear canvas when other user clears
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
