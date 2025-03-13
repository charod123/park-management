const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs").promises;
const app = express();
const server = http.createServer(app);
const bcrypt = require("bcryptjs");

const wss = new WebSocket.Server({
  server,
  perMessageDeflate: true,
  maxPayload: 10 * 1024 * 1024,
});

const connections = new Map();

// ... โค้ด streams, ffmpegProcess, dbname จากตัวอย่างของคุณ ...

let ffmpegProcess = {};
let backupFfmpeg = [];
let streams = [
  {
    sensor_id: "PD_BKE_01",
    ip_camara: "10.255.240.41:554",
    play: false,
  },
  {
    sensor_id: "PD_LSI_01",
    ip_camara: "10.255.240.34:554",
    play: false,
  },
  {
    sensor_id: "PD_BKM_01",
    ip_camara: "10.255.240.28:554",
    play: false,
  },
  {
    sensor_id: "PD_BKP_01",
    ip_camara: "camera13",
    play: false,
  },
  {
    sensor_id: "PD_BKT_01",
    ip_camara: "camera229",
    play: false,
  },
  {
    sensor_id: "PD_BSU_01",
    ip_camara: "camera225",
    play: false,
  },
  {
    sensor_id: "PD_DDG_04",
    ip_camara: "camera229",
    play: false,
  },
  {
    sensor_id: "PD_DDG_03",
    ip_camara: "camera229",
    play: false,
  },
  {
    sensor_id: "PD_DDG_02",
    ip_camara: "camera229",
    play: false,
  },
  {
    sensor_id: "PD_BKA_01",
    ip_camara: "camera229",
    play: false,
  },
  {
    sensor_id: "PD_DDG_01",
    ip_camara: "camera229",
    play: false,
  },
];

const chkPassword = async (hash) => {
  const password = "cctv@rtmp01";
  return await bcrypt.compare(password, hash);
};
async function loadStreams() {
  try {
    const rawData = await fs.readFile("/home/share/app-cam/keys.json", "utf8");
    const parsedData = JSON.parse(rawData);
    streams = parsedData.keys.map((e) => {
      return {
        sensor_id: e,
        ip_camara: "camera13",
        play: false,
      };
    });
  } catch (err) {
    console.error(err);
    // Handle the error as needed
  }
}
// loadStreams();
app.get("/funtion_camara.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./js/funtion_convent_h264_flv.js"));
});

app.get("/funtion_convent_h264_boardway.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./js/funtion_convent_h264_boardway.js"));
});

app.get("/Decoder.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./js/Decoder.js"));
});

app.get("/Player.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./js/Player.js"));
});
app.get("/YUVCanvas.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./js/YUVCanvas.js"));
});
app.get("/video", (req, res) => {
  res.sendFile(path.join(__dirname, "./videoPlayer--flv.html"));
});
app.get("/avc.wasm", (req, res) => {
  res.sendFile(path.join(__dirname, "./js/avc.wasm"));
});
app.get("/flvplayer.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./public/flvplayer.js"));
});
app.get("/flvplayer-control.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./public/flvplayer-control.js"));
});
app.get("/flvplayer-decoder-multiple.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./public/flvplayer-decoder-multiple.js"));
});

app.get("/flvplayer-decoder-baseline.js", (req, res) => {
  res.sendFile(path.join(__dirname, "./public/flvplayer-decoder-baseline.js"));
});
let a_t = {};
let a = 0;
let inx = {};
let device_fail = [];

setInterval(() => {
  for (let i = 0; i < device_fail.length; i++) {
    const ss = device_fail[i];
    const key = "e" + ss.sensor_id + "m0009_water";
    setupFfmpegConnection(key, ss.stream, null, ss.sensor_id);
  }
  // }, 1000 * 60)
}, 1000 * 5);

wss.on("connection", async (ws, req) => {
  let stop_ = true;
  let reset_count = 0;
  const websocket_id = req.headers["sec-websocket-key"];
  const [sensorId, dbName, user, pass] = req.url.substr(1).split("/");
  const chk_pass = await chkPassword(pass);
  if (user !== "dtcgps" || !chk_pass) {
    return ws.close();
  }
  if (sensorId) {
    const newsensor = streams.filter((x) => x.sensor_id != sensorId);
    for (let i = 0; i < newsensor.length; i++) {
      const ss = newsensor[i];
      const key = "e" + ss.sensor_id + "m0009_water";
      setupFfmpegConnection(key, ss.stream, null, ss.sensor_id);
    }
    const stream = streams.find((s) => s.sensor_id == sensorId);

    if (stream && stream.ip_camara) {
      const key = "e" + req.url.substr(1).split("/").slice(0, 2).join("");
      delete inx[key];

      const data = { connection: ws, websocket_id, sensor_id: sensorId, key };
      connections.set(websocket_id, data);
      if (ffmpegProcess[key] && stream.play) {
        console.log("new Client", key);
        console.log("Count Client", connections.size);
        const socket = connections.get(websocket_id);
        socket.connection.send(a_t[key], { binary: true });
        // setupFfmpegConnection(key, stream, ws, sensorId);
      }
      // if (!ffmpegProcess[key] && !stream.play) {
      setupFfmpegConnection(key, stream, ws, sensorId);
      // }
    }
  }
  function setupFfmpegConnection(key, stream, ws, sensorId) {
    const ffmpegArgs = [
      "-err_detect",
      "explode",
      "-v",
      "debug",
      "-fflags",
      "+nobuffer",
      "-flags",
      "+low_delay",
      //'-rtsp_transport', 'tcp',
      "-i",
      `rtmp://203.151.232.141/live/${sensorId}`,
      "-b:v",
      "1500k", // ปรับ bitrate ของวิดีโอ
      //'rtsp://10.255.240.41:554/cam/realmonitor?channel=1&subtype=0&unicast=true&proto=Onvif',
      //'-framerate', '30', '-video_size', '640x480', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-b:v', '2000k', '-vprofile', 'baseline',
      // '-pix_fmt', 'yuv420p', '-vprofile', 'baseline',
      "-tune",
      "zerolatency",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      //'-an',  // ไม่มีเสียง
      "-f",
      "flv",
      "pipe:1",
    ];

    if (!ffmpegProcess[key]) {
      a = 0;
      ffmpegProcess[key] = startFfmpeg(ffmpegArgs, key);
    }
    if (ws) {
      ws.on("close", (e) => handleWebSocketClose(key, sensorId, stream, ws));
      if (ffmpegProcess[key]) {
        ffmpegProcess[key].stdout.on("data", (data) =>
          handleFfmpegData(data, key, stream, ws)
        );
        ffmpegProcess[key].stderr.on("data", (data) =>
          console.log(`FFMPEG Log: ${data}`)
        );
        ffmpegProcess[key].on("close", (data, s) => {
          console.log("sssssss", data, s);
          device_fail.push({ key, sensor_id: sensorId, stream });
          if (!inx[key]) inx[key] = 0;
          inx[key]++;
          if (ffmpegProcess[key] && inx[key] < 3) {
            ffmpegProcess[key].kill();
            delete ffmpegProcess[key];
            stream.play = false;
            // setupFfmpegConnection(key, stream, ws, sensorId);
          }
          // ws.close();
        });

        ffmpegProcess[key].stderr.on("error", (data) => {
          device_fail.push({ key, sensor_id: sensorId, stream });
          if (ffmpegProcess[key]) {
            ffmpegProcess[key].kill();
            delete ffmpegProcess[key];
            stream.play = false;
          }
          console.error(`FFMPEG error: ${data}`);
        });
      } else {
        console.log(object);
        ws.close();
      }
    }
  }

  function handleWebSocketClose(key, sensorId, stream, ws) {
    connections.delete(websocket_id);
    console.log("disconnect");
    // if (connections.size == 0) {
    //     for (let i = 0; i < streams.length; i++) {
    //         const stream = streams[i];
    //         const key = 'e' + stream.sensor_id + 'm0009_water'
    //         if (ffmpegProcess[key]) {
    //             ffmpegProcess[key].kill();
    //             delete ffmpegProcess[key];
    //         }
    //     }
    // }
    console.log(connections.size);
    // if (connections.size == 0) {
    //     for (let i = 0; i < streams.length; i++) {
    //         const linkIP = streams[i];
    //         const key = 'e' + linkIP.sensor_id + 'm0009_water'
    //         if (ffmpegProcess[key]) {
    //             ffmpegProcess[key].kill();
    //             delete ffmpegProcess[key];
    //         }
    //     }
    // }
    setTimeout(() => {
      const forsend = Array.from(connections.values()).filter(
        (x) => x.sensor_id == sensorId
      );
      if (!forsend.length && ffmpegProcess[key]) {
        // ffmpegProcess[key].kill();
        // delete ffmpegProcess[key];
        ws.removeAllListeners("close");
        // stream.play = false;
      }
    }, 200);
  }

  function handleFfmpegData(data, key, stream, ws) {
    a++;
    // console.log(data.length);
    const buffer = Buffer.from(data).toString("utf8");
    if (data.length < 1000) {
      if (buffer.includes("FLV")) {
        a_t[key] = data;
      }
    }
    // if (buffer != '[NULL @ 0x127604710] SEI type 5 size 309 truncated at 242' && buffer != '[NULL @ 0x127604710] SEI type 5 size 309 truncated at 241') {
    ws.send(data, { binary: true });
    stream.play = true;
    // }
  }
});
function startFfmpeg(args, key) {
  const options = {
    maxBuffer: 10 * 1024 * 1024,
    detached: false,
  };

  const process = spawn("ffmpeg", args, options);
  return process;
}

// ... โค้ดเหลือจากตัวอย่างของคุณ ...

server.listen(3008, () => {
  console.log("Server is running on port 3008");
});
