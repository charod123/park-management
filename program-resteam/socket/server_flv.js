const express = require("express");
const { Server } = require("socket.io");
const http = require("http");
const path = require("path");
const amqp = require("amqplib");
const config = require("../configs/app");
const zlib = require("zlib");
const WEBSOCKET_PORT = config.websocket_port;
const app = express();
let minNaluPerChunk = 30,
  interval = 0,
  current = 0,
  start = 0,
  end = 0;

// กำหนดตัวแปร conn เพื่อเก็บอินสแตนซ์การเชื่อมต่อกับ RabbitMQ
let conn = null;

// ตั้งค่า channel ใน object โดยใช้ queueName เป็น key
const channels = {};
const statusSendHeader = {};

app.use(express.static(path.join(__dirname, "public"))); // Ensure this directory holds your index.html
const rabbitConfig = {
  hostname: config.rabbitmq_host,
  port: config.rabbitmq_port,
  username: config.rabbitmq_user,
  password: config.rabbitmq_pass,
};

const server = http.createServer(app);

const WebSocket = require("ws");

const wss = new WebSocket.Server({ server, perMessageDeflate: true });
wss.on("connection", async (ws, req) => {
  const websocket_id = req.headers["sec-websocket-key"];
  console.log("New websocket connection");
  startRabbitMQ("OUT_03_PTZ", ws);

  ws.on("error", function error(error) {
    console.log("WebSocket error");
  });
  ws.on("close", function close(msg) {
    ws.close();
    console.log("WebSocket close", msg);
  });
});

// RabbitMQ connection
async function startRabbitMQ(queueName, socket) {
  try {
    if (queueName) {
      const queue = "/" + queueName; // Define your queue name here
      const header = "header" + queue;
      // เช็คว่ามี channel สำหรับ queueName นี้หรือยัง
      if (!channels[queue]) {
        // หากไม่มี สร้าง channel ใหม่
        if (!conn) {
          // หากยังไม่เชื่อมต่อ ลองเชื่อมต่อใหม่
          conn = await amqp.connect(rabbitConfig);
        }
        channels[queue] = await conn.createChannel();
        channels[header] = await conn.createChannel();
        // ประกาศ queue
        await channels[header].assertQueue(header, {
          durable: false,
        });
        await channels[queue].assertQueue(queue, { durable: false });
      }
      // รับข้อความจาก queue
      let data = [];
      channels[queue].consume(queue, (msg) => {
        if (msg != null) {
          // if (interval) {
          //   clearInterval(interval);
          // }
          // data.push(msg.content);
          wss.clients.forEach(function each(client) {
            if (client.readyState === WebSocket.OPEN) {
              client.send(msg.content, { binary: true });
            }
          });

          //   channels[queue].ack(msg);
        }
      });
      // channels[header].consume(header, (msg) => {
      //   if (msg != null) {
      //     statusSendHeader[header] = true;
      //     socket.send(msg.content, { binary: true });

      //     channels[queue].ack(msg);
      //   }
      // });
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
