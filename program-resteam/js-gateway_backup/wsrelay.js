const fs = require("fs"),
  http = require("http"),
  ws = require("ws"),
  url = require("url");

const STREAM_PORT = 8081,
  WEBSOCKET_PORT = 8082;

// WebSocket Server
const socketServer = new ws.Server({
  port: WEBSOCKET_PORT,
  perMessageDeflate: false,
});
socketServer.connectionCount = 0;
socketServer.on("connection", function (socket, upgradeReq) {
  socketServer.connectionCount++;
  console.log(
    "New websocket connection: ",
    (upgradeReq || socket.upgradeReq).socket.remoteAddress,
    (upgradeReq || socket.upgradeReq).headers["user-agent"],
    "(" + socketServer.connectionCount + " total)"
  );
  socket.on("close", function (code, message) {
    socketServer.connectionCount--;
    console.log(
      "Disconnected websocket (" + socketServer.connectionCount + " total)"
    );
  });
});

socketServer.broadcast = function (data) {
  socketServer.clients.forEach(function each(client) {
    if (client.readyState === ws.OPEN) {
      client.send(data, { binary: true }); // ส่งเป็นข้อมูลไบนารี
    }
  });
};

// HTTP Server for incoming stream
const streamServer = http.createServer(function (request, response) {
  // ... (โค้ดเดิมของคุณที่นี่) ...
  response.connection.setTimeout(0);
  console.log(
    "Stream Connected: " +
      request.socket.remoteAddress +
      ":" +
      request.socket.remotePort
  );
  request.on("data", function (data) {
    console.log("rcv data :" + data.length + "b");
    socketServer.broadcast(data); // ส่งข้อมูลไปยัง clients
  });
  request.on("end", function () {
    console.log("close stream");
    if (request.socket.recording) {
      request.socket.recording.close();
    }
  });
  // ... (โค้ดเดิมของคุณที่นี่) ...
});
streamServer.headersTimeout = 0;
streamServer.listen(STREAM_PORT);

// Just an http server to provide the web page
http
  .createServer(function (req, res) {
    const parsed = url.parse(req.url, true);
    const filename = "." + parsed.pathname;

    fs.readFile(filename, function (err, data) {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/html" });
        return res.end("404 Not Found");
      }
      console.log("HTTP request " + filename);
      if (filename.endsWith("html"))
        res.writeHead(200, { "Content-Type": "text/html" });
      if (filename.endsWith("wasm"))
        res.writeHead(200, { "Content-Type": "application/wasm" });
      res.write(data);
      return res.end();
    });
  })
  .listen(8080);
console.log("Copy in your browser http://localhost:8080/");
console.log(
  "Listening for incomming http stream on http://localhost:" + STREAM_PORT + "/"
);
console.log("Waiting ws connections on ws://localhost:" + WEBSOCKET_PORT + "/");

// // ... (โค้ดเดิมของคุณที่นี่) ...

// const fs = require("fs"),
//   http = require("http"),
//   url = require("url");
// const io = require("socket.io")(http);

// const STREAM_PORT = 8081,
//   WEBSOCKET_PORT = 8082;

// // WebSocket Server
// io.on("connection", function (socket) {
//   console.log("New websocket connection");

//   socket.on("disconnect", function () {
//     console.log("Disconnected websocket");
//   });
// });

// // HTTP Server for incoming stream
// const streamServer = http.createServer(function (request, response) {
//   // ... (โค้ดเดิมของคุณที่นี่) ...
//   response.connection.setTimeout(0);
//   console.log(
//     "Stream Connected: " +
//       request.socket.remoteAddress +
//       ":" +
//       request.socket.remotePort
//   );
//   request.on("data", function (data) {
//     console.log("rcv data :" + data.length + "b");
//     io.emit("streamData", data); // ส่งข้อมูลไปยัง clients ผ่าน socket.io
//   });
//   request.on("end", function () {
//     console.log("close stream");
//     if (request.socket.recording) {
//       request.socket.recording.close();
//     }
//   });
//   // ... (โค้ดเดิมของคุณที่นี่) ...
// });
// streamServer.headersTimeout = 0;
// streamServer.listen(STREAM_PORT);

// // Just an http server to provide the web page
// http
//   .createServer(function (req, res) {
//     const parsed = url.parse(req.url, true);
//     const filename = "." + parsed.pathname;

//     fs.readFile(filename, function (err, data) {
//       if (err) {
//         res.writeHead(404, { "Content-Type": "text/html" });
//         return res.end("404 Not Found");
//       }
//       console.log("HTTP request " + filename);
//       if (filename.endsWith("html"))
//         res.writeHead(200, { "Content-Type": "text/html" });
//       if (filename.endsWith("wasm"))
//         res.writeHead(200, { "Content-Type": "application/wasm" });
//       res.write(data);
//       return res.end();
//     });
//   })
//   .listen(8080);
// console.log("Copy in your browser http://localhost:8080/");
// console.log(
//   "Listening for incomming http stream on http://localhost:" + STREAM_PORT + "/"
// );
// console.log("Waiting ws connections on ws://localhost:" + WEBSOCKET_PORT + "/");
