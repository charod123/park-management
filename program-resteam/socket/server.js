const express = require("express");
const { Server } = require("socket.io");
const http = require("http");
const path = require("path");
const amqp = require("amqplib");
const config = require("../configs/app");
const zlib = require("zlib");
const WEBSOCKET_PORT = config.websocket_port;
const app = express();
const brotli = require("brotli");
const snappy = require("snappy");
const lz4 = require("lz4");

// กำหนดตัวแปร conn เพื่อเก็บอินสแตนซ์การเชื่อมต่อกับ RabbitMQ
let conn = null;

// ตั้งค่า channel ใน object โดยใช้ queueName เป็น key
const channels = {};
app.use(express.static(path.join(__dirname, "public"))); // Ensure this directory holds your index.html
const rabbitConfig = {
  hostname: config.rabbitmq_host,
  port: config.rabbitmq_port,
  username: config.rabbitmq_user,
  password: config.rabbitmq_pass,
};

const server = http.createServer(app);
const io = new Server(server, {
  httpCompression: {
    // Engine.IO options
    threshold: 2048, // defaults to 1024
    // Node.js zlib options
    chunkSize: 26 * 1024, // defaults to 16 * 1024
    windowBits: 24, // defaults to 15
    memLevel: 8, // defaults to 8
  },
  transports: ["websocket", "polling"],
  maxHttpBufferSize: 4 * 1024 * 1024,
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

io.on("connection", (socket) => {
  console.log("New websocket connection");

  socket.on("disconnect", (e) => {
    console.log("Disconnected websocket");
  });
  socket.on("fristConnection", (msg) => {
    startRabbitMQ(msg.toString(), socket);
  });
  // Here, subscribe to RabbitMQ and emit messages to this socket
  // You might want to do this outside of the connection event
  // depending on your application logic
});

// RabbitMQ connection
async function startRabbitMQ(queueName, socket) {
  try {
    if (queueName) {
      const queue = "/" + queueName; // Define your queue name here
      // เช็คว่ามี channel สำหรับ queueName นี้หรือยัง
      if (!channels[queue]) {
        // หากไม่มี สร้าง channel ใหม่
        if (!conn) {
          // หากยังไม่เชื่อมต่อ ลองเชื่อมต่อใหม่
          conn = await amqp.connect(rabbitConfig);
        }
        channels[queue] = await conn.createChannel();
        // ประกาศ queue
        await channels[queue].assertQueue(queue, { durable: false });
      }

      // รับข้อความจาก queue
      channels[queue].consume(queue, (msg) => {
        if (msg != null) {
          io.emit(queue, msg.content);
          //   channels[queue].ack(msg);
        }
      });
    }
  } catch (error) {
    console.error("Error in startRabbitMQ function:", error);
    // ควรมีการจัดการข้อผิดพลาด เช่น ลองเชื่อมต่อใหม่ หรือปิด channel เดิม
  }
}

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "./public", "index.html"));
});

server.listen(WEBSOCKET_PORT, async () => {
  try {
    // เชื่อมต่อกับ RabbitMQ
    conn = await amqp.connect(rabbitConfig);
  } catch (error) {
    console.error("Failed to connect to RabbitMQ:", error);
    // ควรมีการจัดการข้อผิดพลาด เช่น ลองเชื่อมต่อใหม่
  }
  console.log(`Listening for WebSocket connections on port ${WEBSOCKET_PORT}`);
});

setTimeout(() => {
  process.exit(1);
}, 5 * 60 * 1000);
