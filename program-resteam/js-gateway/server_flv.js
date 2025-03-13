const http = require("http");
let channel;
const config = require("../configs/app");
const { connectToRabbitMQ, publishToQueue } = require("./rabbit");
const STREAM_PORT = config.steam_port;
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
    const roomName = request.url; // ถ้า URL มี '/' นำหน้า
    if (roomName) {
      // if (data.length < 1000) {
      //   const buffer = Buffer.from(data).toString("utf8");
      //   if (buffer.includes("FLV")) {
      //     publishToQueue(channel, "header" + roomName, data, 99999999);
      //   }
      // }
      publishToQueue(channel, roomName, data);
    }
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
streamServer.listen(STREAM_PORT, async () => {
  channel = await connectToRabbitMQ();
  console.log(
    "Listening for incomming http stream on http://localhost:" +
      STREAM_PORT +
      "/"
  );
});

setTimeout(() => {
  process.exit(1);
}, 5 * 60 * 1000);
