const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get(['/admin', '/admin/', '/admin.html', '/admin.html/'], (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});
});
let drivers = [];
let requests = [];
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
  socket.on('counter-offer', (data) => {
    var driver = drivers.find((d) => d.id === socket.id);
    var driverName = driver ? (driver.name || 'السائق') : 'السائق';
    io.emit('counter-offer-received', { driver: driverName, price: data.price, name: data.name });
  });
  socket.on('accept-counter', (data) => {
    io.emit('counter-accepted', data);
  });
  socket.on('reject-counter', (data) => {
    io.emit('counter-rejected', data);
  });
  socket.on('disconnect', () => {
    drivers = drivers.filter((d) => d.id !== socket.id);
    io.emit('drivers-update', drivers);
  });
});
const PORT = process.env.PORT || 10000;
server.listen(PORT, () => console.log('Wassilny running on ' + PORT));
