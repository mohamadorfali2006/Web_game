const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const QRCode = require('qrcode');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
  pingInterval: 2000,
  pingTimeout: 5000,
});

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'host.html')));
app.get('/play', (req, res) => res.sendFile(path.join(__dirname, 'public', 'controller.html')));

// QR code endpoint
// Trust proxy so req detects ngrok's forwarded host/proto
app.set('trust proxy', true);

app.get('/qr', async (req, res) => {
  try {
    // Allow override via env (e.g. PUBLIC_URL=https://xxxx.ngrok-free.app)
    let url;
    if (process.env.PUBLIC_URL) {
      url = process.env.PUBLIC_URL.replace(/\/+$/, '') + '/play';
    } else {
      const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
      const host  = req.headers['x-forwarded-host']  || req.headers.host;
      url = `${proto}://${host}/play`;
    }

    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    });
    res.json({ qr: qrDataUrl, url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Game State ────────────────────────────────────────────────────────────────
const COLORS = [
  '#FF4136', '#2ECC40', '#0074D9', '#FF69B4', '#FF851B',
  '#B10DC9', '#01FF70', '#7FDBFF', '#F012BE', '#FFDC00',
  '#39CCCC', '#FF6B6B', '#A8E6CF', '#FFD93D', '#6C5CE7',
];

const players = new Map();   // socketId → { id, name, color, colorIndex }
const eliminatedThisRound = new Set(); // socketIds blocked from rejoining until next round
let hostSocketId = null;
let colorIndex = 0;

// ─── Socket Events ─────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  // ── HOST ──────────────────────────────────────────────────────────────
  socket.on('register_host', () => {
    hostSocketId = socket.id;
    socket.join('host');
    console.log('[HOST] Registered');

    // Send existing players to newly connected host
    socket.emit('sync_players', Array.from(players.values()));
  });

  // ── PLAYER JOIN ───────────────────────────────────────────────────────
  socket.on('player_join', ({ name }) => {
    if (socket.id === hostSocketId) return;

    // Block eliminated players from rejoining until the next round
    if (eliminatedThisRound.has(socket.id)) {
      socket.emit('join_blocked', { reason: 'eliminated' });
      return;
    }

    const color = COLORS[colorIndex % COLORS.length];
    const playerData = {
      id: socket.id,
      name: name || `Player ${players.size + 1}`,
      color,
      colorIndex: colorIndex++,
    };

    players.set(socket.id, playerData);

    // Confirm to player
    socket.emit('join_confirmed', playerData);

    // Tell host to spawn this player
    io.to('host').emit('player_joined', playerData);

    console.log(`[JOIN] ${playerData.name} (${color})`);
  });

  // ── MOVEMENT INPUT ────────────────────────────────────────────────────
  // Throttled by client; just relay direction vector to host
  socket.on('move', ({ dx, dy }) => {
    io.to('host').emit('player_move', { id: socket.id, dx, dy });
  });

  // ── POWER DASH ───────────────────────────────────────────────────────
  socket.on('dash', ({ dx, dy }) => {
    io.to('host').emit('player_dash', { id: socket.id, dx, dy });
  });

  // ── PLAYER ELIMINATED (from host) ────────────────────────────────────
  socket.on('eliminate_player', ({ id }) => {
    if (socket.id !== hostSocketId) return;
    const target = io.sockets.sockets.get(id);
    if (target) {
      target.emit('eliminated');
    }
    players.delete(id);
    eliminatedThisRound.add(id); // can't rejoin this round
    io.to('host').emit('player_left', { id });
  });

  // ── GAME RESET ───────────────────────────────────────────────────────
  socket.on('game_reset', () => {
    if (socket.id !== hostSocketId) return;
    players.clear();
    eliminatedThisRound.clear();
    colorIndex = 0;
    io.emit('game_reset');
    console.log('[RESET] Game reset by host');
  });

  // ── DISCONNECT ───────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    console.log(`[-] Disconnected: ${socket.id}`);

    if (socket.id === hostSocketId) {
      hostSocketId = null;
      console.log('[HOST] Host disconnected');
      return;
    }

    if (players.has(socket.id)) {
      players.delete(socket.id);
      io.to('host').emit('player_left', { id: socket.id });
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`\n🥊 QR Sumo Arena running at http://localhost:${PORT}`);
  console.log(`📱 Mobile controller at http://localhost:${PORT}/play\n`);
});
