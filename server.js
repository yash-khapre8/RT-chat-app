// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Store connected users
let users = {};

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // User joins with a name
  socket.on('join', (username) => {
    users[socket.id] = username;
    console.log(`${username} joined`);

    // Tell everyone someone joined
    io.emit('message', {
      user: 'System',
      text: `${username} joined the chat!`,
      time: new Date().toLocaleTimeString()
    });

    // Send updated user list
    io.emit('userList', Object.values(users));
  });

  // User sends a message
  socket.on('sendMessage', (text) => {
    const username = users[socket.id] || 'Anonymous';
    io.emit('message', {
      user: username,
      text: text,
      time: new Date().toLocaleTimeString()
    });
  });

  // User disconnects
  socket.on('disconnect', () => {
    const username = users[socket.id];
    delete users[socket.id];

    if (username) {
      io.emit('message', {
        user: 'System',
        text: `${username} left the chat.`,
        time: new Date().toLocaleTimeString()
      });
      io.emit('userList', Object.values(users));
    }

    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Chat server running on port ${PORT}`);
});