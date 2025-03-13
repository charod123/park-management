// const http = require("http");

// const STREAM_PORT = 8081;

// // สร้าง HTTP Server สำหรับการรับ stream

// const streamServer = http.createServer(function (request, response) {
//   // แยกชื่อ stream จาก URL
//   const streamName = request.url.substring(1); // ลบ '/' ที่อยู่ด้านหน้า
//   console.log(`Stream Name: ${streamName}`);

//   response.connection.setTimeout(0);
//   console.log(
//     `Stream Connected: ${request.socket.remoteAddress}:${request.socket.remotePort}`
//   );

//   request.on("data", function (data) {
//     // ที่นี่คุณสามารถจัดการข้อมูลที่ได้รับตาม streamName

//     if (streamName === "g1") {
//       console.log("streamName1");
//     } else if (streamName === "g2") {
//       console.log("streamName122");
//     }
//   });

//   request.on("end", function () {
//     console.log(`Stream ${streamName} closed`);
//     if (request.socket.recording) {
//       request.socket.recording.close();
//     }
//   });
// });

// streamServer.headersTimeout = 0;
// streamServer.listen(STREAM_PORT);

// console.log(
//   `Listening for incoming HTTP stream on http://localhost:${STREAM_PORT}/`
// );

// const { Kafka } = require("kafkajs");
// const http = require("http");
// require("dotenv").config();
// const kafka = new Kafka({
//   clientId: "express-app",
//   brokers: ["49.0.82.234:8082"],
// });
// const producer = kafka.producer();
// const STREAM_PORT = 3000;

// const app = express();
// const server = http.createServer(app);

// const run = async () => {
//   // ติดต่อ Kafka producer
//   await producer.connect();
//   const io = require("./configs/socketio")(server);
//   app.set("socketio", io);
//   // สร้าง HTTP Server สำหรับการรับ stream
//   const streamServer = http.createServer(async function (request, response) {
//     const streamName = request.url.substring(1); // แยกชื่อ stream จาก URL
//     console.log(`Stream Name: ${streamName}`);

//     response.connection.setTimeout(0);

//     request.on("data", async function (data) {
//       // ส่งข้อมูลไปยัง Kafka โดยใช้ชื่อ stream เป็น topic
//       console.log("rcv data :" + data.length + "b");
//       io.to(socket.id).emit(streamName, message.value);
//     });

//     request.on("end", function () {
//       console.log(`Stream ${streamName} closed`);
//     });
//   });

//   streamServer.listen(STREAM_PORT, () => {});
//   console.log(
//     `Listening for incoming HTTP stream on http://localhost:${STREAM_PORT}/`
//   );
// };

// run().catch((error) => {
//   console.error(error);
//   process.exit(0);
// });

const fs = require("fs"),
  http = require("http"),
  url = require("url");
const { Server } = require("socket.io");
const express = require("express");
const path = require("path");
const STREAM_PORT = 8081,
  WEBSOCKET_PORT = 8082;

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
    // console.log("rcv data :" + data.length + "b");
    io.emit(request.url, data); // ส่งข้อมูลไปยัง clients ผ่าน socket.io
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
const listClients = {}; // บันทึกเวลาล่าสุดของการโต้ตอบสำหรับแต่ละ socket

// Socket.IO Server
const io = new Server(streamServer, {
  httpCompression: {
    // Engine.IO options
    threshold: 2048, // defaults to 1024
    // Node.js zlib options
    chunkSize: 8 * 1024, // defaults to 16 * 1024
    windowBits: 14, // defaults to 15
    memLevel: 7, // defaults to 8
  },
  transports: ["websocket", "polling"],
  maxHttpBufferSize: 1024 * 1024,
  connectionStateRecovery: {
    // the backup duration of the sessions and the packets
    maxDisconnectionDuration: 2 * 60 * 1000,

    // whether to skip middlewares upon successful recovery
    skipMiddlewares: true,
  },
  pingInterval: 10000,
  pingTimeout: 20000,
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", function (socket) {
  console.log("New websocket connection");
  socket.on("disconnect", function () {
    console.log("Disconnected websocket");
  });
});

// Just an http server to provide the web page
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
const app = express();
app.use(express.static(path.join(__dirname, "./index.html")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "./index.html"));
});
app.listen(WEBSOCKET_PORT);
console.log(
  "Listening for incomming http stream on http://localhost:" + STREAM_PORT + "/"
);
console.log("Waiting ws connections on ws://localhost:" + WEBSOCKET_PORT + "/");
