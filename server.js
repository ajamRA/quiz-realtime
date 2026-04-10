const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

let latestState = null;

app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.redirect('/moderator');
});

app.get('/scoreboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'score', 'index.html'));
});

app.get('/moderator', (req, res) => {
  res.sendFile(path.join(__dirname, 'kuiz-stem-tahun2.html'));
});

app.get('/healthz', (req, res) => {
  res.status(200).json({ ok: true });
});

io.on('connection', (socket) => {
  socket.emit('state:init', latestState);

  socket.on('state:register', (info) => {
    socket.data.role = info?.role || 'unknown';
    socket.data.clientId = info?.clientId || socket.id;
  });

  socket.on('state:update', (payload) => {
    if (!payload || typeof payload !== 'object') return;
    latestState = {
      ...payload,
      updatedAt: Date.now()
    };
    io.emit('state:update', latestState);
  });
});

server.listen(PORT, () => {
  console.log(`Quiz realtime server running at http://localhost:${PORT}`);
  console.log(`Moderator: http://localhost:${PORT}/moderator`);
  console.log(`Scoreboard: http://localhost:${PORT}/scoreboard`);
});
