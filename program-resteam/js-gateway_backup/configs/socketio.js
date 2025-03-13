// socketio.js
const socketIo = require("socket.io");

module.exports = (server) => {
  const io = socketIo(server);

  // Array to store socketIDs
  const connectedSockets = new Map();

  return io;
};
