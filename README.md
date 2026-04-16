# Lightboard - Real-Time Collaborative Drawing

A minimal web app where multiple users can draw on the same canvas and see updates instantly.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```

The server runs on `http://localhost:3000`

### 3. Open in Multiple Browsers
- Open `http://localhost:3000` in one browser tab
- Open `http://localhost:3000` in another tab (or different browser/device)
- Start drawing in one tab—see strokes appear instantly in the other!

## Features

✅ Real-time stroke synchronization  
✅ Color picker  
✅ Adjustable brush size  
✅ Clear canvas (clears for all users)  
✅ Touch support (mobile/tablet)  
✅ Throttled socket emissions (no lag)  
✅ Responsive full-screen canvas  

## Project Structure

```
realtime-lightboard/
├── server.js          # Express + Socket.io server
├── package.json       # Dependencies
├── public/
│   ├── index.html     # UI markup
│   ├── script.js      # Drawing & socket logic
│   └── style.css      # Styling
└── README.md          # This file
```

## How It Works

**Backend (server.js)**
- Express serves static files from `/public`
- Socket.io listens for `draw` and `clear` events
- Broadcasts events to all connected clients (stateless, no persistence)

**Frontend (script.js)**
- Captures mouse/touch events on the canvas
- Draws locally immediately (no lag)
- Emits `draw` events to server (throttled ~15ms)
- Listens for `draw` events from other users
- Listens for `clear` events to reset canvas

## Socket Events

### `draw`
**Sent from:** Client (while drawing)  
**Payload:**
```json
{
  "x0": number,
  "y0": number,
  "x1": number,
  "y1": number,
  "color": string,
  "size": number
}
```
**Broadcast:** To all other clients

### `clear`
**Sent from:** Client (when clear button clicked)  
**Broadcast:** To all other clients

## Technical Notes

- **No authentication:** Anyone can access the app
- **No database:** All data is ephemeral
- **No persistence:** Drawings disappear when all users disconnect
- **Stateless server:** Server only forwards events
- **Throttled emissions:** Emits ~60–70 times per second max (not every pixel)
- **Canvas API:** Pure HTML5 Canvas 2D context
- **No frameworks:** Vanilla JavaScript only

## Testing

1. **Local**: Open 2 tabs on `localhost:3000`
2. **Network**: Get your local IP (`ipconfig getifaddr en0` on Mac) and open `http://<IP>:3000` on another device
3. **Draw** in one tab and verify instant sync in the other
4. **Clear** and verify both canvases reset

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Touch support included

## Troubleshooting

**Canvas not appearing?**
- Check console for errors (`F12` → Console tab)
- Ensure server is running (`npm start`)
- Try hard refresh: `Ctrl+Shift+R` (or `Cmd+Shift+R` on Mac)

**Strokes not syncing?**
- Open browser console to see connection logs
- Check that both tabs see "Connected to server"
- Verify server isn't reporting errors

**Server won't start?**
- Ensure Node.js is installed (`node --version`)
- Ensure port 3000 isn't in use (`lsof -i :3000` on Mac/Linux)
- Kill conflicting process if needed: `kill -9 <PID>`

---

**Build time**: Minimal real-time correctness focused. No fluff. Pure sync.
