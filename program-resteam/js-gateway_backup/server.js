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

const { Kafka } = require("kafkajs");
const http = require("http");
require("dotenv").config();
const kafka = new Kafka({
  clientId: "express-app",
  brokers: ["49.0.82.234:8082"],
});
const producer = kafka.producer();
const STREAM_PORT = 3000;

const run = async () => {
  // ติดต่อ Kafka producer
  await producer.connect();

  // สร้าง HTTP Server สำหรับการรับ stream
  const streamServer = http.createServer(async function (request, response) {
    const streamName = request.url.substring(1); // แยกชื่อ stream จาก URL
    console.log(`Stream Name: ${streamName}`);

    response.connection.setTimeout(0);

    request.on("data", async function (data) {
      // ส่งข้อมูลไปยัง Kafka โดยใช้ชื่อ stream เป็น topic
      console.log("rcv data :" + data.length + "b");
      await producer.send({
        topic: streamName,
        messages: [
          { value: data.toString() }, // ข้อมูลอาจต้องการการแปลง format ก่อนส่ง
        ],
      });
    });

    request.on("end", function () {
      console.log(`Stream ${streamName} closed`);
    });
  });

  streamServer.listen(STREAM_PORT, () => {});
  console.log(
    `Listening for incoming HTTP stream on http://localhost:${STREAM_PORT}/`
  );
};

run().catch((error) => {
  console.error(error);
  process.exit(0);
});
