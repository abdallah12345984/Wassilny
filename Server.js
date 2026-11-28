const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));
app.use(express.json());

let drivers = [];
let requests = [];

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
  console.log('user connected', socket.id);

  socket.on('driver-online', (driver) => {
    drivers.push({ id: socket.id, ...driver });
    io.emit('drivers-update', drivers);
  });

  socket.on('new-request', (reqData) => {
    requests.push(reqData);
    io.emit('new-request-to-drivers', reqData);
  });

  socket.on('accept-request', (data) => {
    io.emit('request-accepted', data);
  });

  socket.on('disconnect', () => {
    drivers = drivers.filter(d => d.id !== socket.id);
    io.emit('drivers-update', drivers);
  });
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, () => console.log('Wassilny running on ' + PORT));
