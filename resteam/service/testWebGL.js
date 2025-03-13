const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const { spawn } = require("child_process");
const path = require("path");
const app = express();
const server = http.createServer(app);
require("dotenv").config();
const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "express-app",
  brokers: [`${process.env.KAFKA_HOST}:${process.env.KAFKA_PORT}`],
});

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUPID });

const io = require("./configs/socketio")(server);
app.set("socketio", io);
app.use(express.static("../public"));
app.get("/", (req, res) => {
  const { id } = req.query;
  
  res.sendFile(path.join(__dirname, "../view/index.html"));

  // if (!id) return res.status(500).json({ message: "can't find Id" });

  // io.on("connection", async (socket) => {
  //   console.log("A user connected: " + socket);

  //   // ส่งข้อมูลที่เคยรับมาจาก AMQP ไปยัง client ที่เชื่อมต่อใหม่
  //   socket.on("fristConnect", async (data) => {
  //     // ทำตามต้องการกับข้อมูลที่เคยรับมาจาก AMQP
  //     // ...
  //   });

  //   await consumer.connect();
  //   await consumer.subscribe({ topic: id, fromBeginning: true });

  //   consumer.run({
  //     eachMessage: async ({ topic, partition, message }) => {
  //       console.log(message.value.length);
  //       io.to(socket.id).emit(id, message.value);
  //     },
  //   });

  //   socket.on("disconnect", () => {
  //     console.log("User disconnected");
  //   });
  // });
});

server.listen(3002, () => {
  console.log("Server is running on port 3002");
});
