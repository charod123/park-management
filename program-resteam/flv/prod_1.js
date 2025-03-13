const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs").promises;
const app = express();
const server = http.createServer(app);
const bcrypt = require("bcryptjs");

const wss = new WebSocket.Server({ server, perMessageDeflate: true });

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
  // {
  //   sensor_id: "PD_LSI_01",
  //   ip_camara: "10.255.240.34:554",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_BKM_01",
  //   ip_camara: "10.255.240.28:554",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_BKP_01",
  //   ip_camara: "camera13",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_BKT_01",
  //   ip_camara: "camera229",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_BSU_01",
  //   ip_camara: "camera225",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_DDG_04",
  //   ip_camara: "camera229",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_DDG_03",
  //   ip_camara: "camera229",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_DDG_02",
  //   ip_camara: "camera229",
  //   play: false,
  // },
  // {
  //   sensor_id: "PD_DDG_01",
  //   ip_camara: "camera229",
  //   play: false,
  // },
];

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

const headerData = {};
let a = 0;
let inx = 0;
// const mockup = [
//     {
//       rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJcgp6pY%2BFc3FrxCs81tRj5a9FC4z2kzFSVBA0%2BoLZFk1mwUZaNRt3PBvucI1aKimz0c8jUpYP9BXnUxpT8MPhyyJZ5sk%2BxZcYyVFKqq4mV9VlcmALHpz3IBKw0OZVCLopVs8LtVTWykZIeLiclBoz8UzVtsEM%2Fyb77EOaQhP4Qmy0yVVxnKHGR3FgxBE1at2tEMnsFrqXatCGQw%2B9DLwLO",
//       steamId: "OUT_03_PTZ",
//       bitrate: "1000k",
//       resolution: "640x480",
//       hoststeam: "http://localhost:8089",
//       framerate: "6",
//     },
//     {
//       rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJbm5G5CxQycV5vBsr6RYCwTafty7Vj6EK8SEw8bP56nw1nDZwXye5UOw6Uq19vAugetVyYxT3I9TvLoSsGwg74RGOxtmr2l3MwfcC%2BTks3%2BOUORjmDuZS2YI4n3TPxO3AjBp1SbFyrG1td8IVRrdwT6lMTbXLJl9zQQFew3k9zppvcxd407X%2F7DNpvUq0Qt5un8oUyHXql6TyPQ6otzZRC",
//       steamId: "OUT_01",
//       bitrate: "1000k",
//       resolution: "640x480",
//       hoststeam: "http://localhost:8089",
//       framerate: "6",
//     },
//     {
//       rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wIWjWfwV3ZRpB%2BauAGA%2BFOE0J9nzbaHfX2Ki7alwO5EYkiLe5tuURY%2FE7D9jBniNuRXLgQXMBqVy%2BFtDrqpMz8Wtnw5Lv1wzxaeKUnH1uBVUnmT8CukT9otxjYfmqDqbPwruemJTTbfaMarolUql6QCpYlGrATBNo8XYMS4GimiACw1CJVScloVhMfePvQgMezxHm004D9RMlIQgchm1chc",
//       steamId: "OUT_03",
//       bitrate: "1000k",
//       resolution: "640x480",
//       hoststeam: "http://localhost:8089",
//       framerate: "6",
//     },
//     // {
//     //   rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wKdiZjduuk5Ih%2B6H4SALWjMIciid6C021V3zjivY8MIWCV7MtFdvfFzhbv%2BijOThquKEN05YZtNNF2dBhxL7biWFuTTeArpCTELoG%2FUeheptdbVlzKbL4edI2HbdQZYWOh5FOGWYDpCMmsH8EEoHYFfyniHm4%2F5p4pk5%2B4%2Bu%2BAbgOdFqARXSTNpQXrgUIWYmKHWJr71SHzVO5t%2FheroRnKx",
//     //   steamId: "IN_06",
//     //   bitrate: "1000k",
//     //   resolution: "640x480",
//     //   hoststeam: "http://localhost:8089",
//     //   framerate: "6",
//     // },
//   ];

const getStremAll = () => {
  for (let i = 0; i < streams.length; i++) {
    const linkIP = streams[i];
    const ffmpegArgs = [
      "-fflags",
      "+nobuffer",
      "-flags",
      "+low_delay",
      //'-rtsp_transport', 'tcp',
      "-i",
      "rtsp://admin:%40Admin12345@192.168.26.37:554/unicast/c2/s0/live",
      // "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJcgp6pY%2BFc3FrxCs81tRj5a9FC4z2kzFSVBA0%2BoLZFk1mwUZaNRt3PBvucI1aKimz0c8jUpYP9BXnUxpT8MPhyyJZ5sk%2BxZcYyVFKqq4mV9VlcmALHpz3IBKw0OZVCLopVs8LtVTWykZIeLiclBoz8UzVtsEM%2Fyb77EOaQhP4Qmy0yVVxnKHGR3FgxBE1at2tEMnsFrqXatCGQw%2B9DLwLO",
      //   `rtmp://${
      //     [
      //       "PD_BKA_02",
      //       "PD_BKE_01",
      //       "PD_BKM_01",
      //       "PD_BKP_01",
      //       "PD_BKT_01",
      //       "PD_BSU_01",
      //       "PD_BSU_02",
      //       "PD_WTL_01",
      //       "PD_WTL_02",
      //     ].includes(linkIP.sensor_id)
      //       ? "203.151.232.141"
      //       : "203.151.232.151"
      //   }/live/${linkIP.sensor_id}`,
      //'rtsp://10.255.240.41:554/cam/realmonitor?channel=1&subtype=0&unicast=true&proto=Onvif',
      //'-framerate', '30', '-video_size', '640x480', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-b:v', '2000k', '-vprofile', 'baseline',
      // '-pix_fmt', 'yuv420p', '-vprofile', 'baseline',
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      //'-an',  // ไม่มีเสียง
      "-f",
      "flv",
      "pipe:1",
    ];
    const key = "e" + linkIP.sensor_id + "m0009_water";
    if (ffmpegProcess[key]) {
      ffmpegProcess[key].kill();
      delete ffmpegProcess[key];
    }
    ffmpegProcess[key] = startFfmpeg(ffmpegArgs, key);
    ffmpegProcess[key].stdout.on("data", (data) => {
      if (data.length < 1000) {
        const buffer = Buffer.from(data).toString("utf8");
        if (buffer.includes("FLV")) {
          headerData[key] = data;
        }
      }
      linkIP.play = true;
    });
  }
};
getStremAll();
setInterval(() => {
  getStremAll();
}, 30 * 60 * 1000);
wss.on("connection", async (ws, req) => {
  let stop_ = true;
  let reset_count = 0;
  const websocket_id = req.headers["sec-websocket-key"];

  const [sensorId, dbName, user, pass] = req.url.substr(1).split("/");

  if (sensorId) {
    const stream = streams.find((s) => s.sensor_id == sensorId);

    if (stream && stream.ip_camara) {
      const key = "e" + req.url.substr(1).split("/").slice(0, 2).join("");

      const data = { connection: ws, websocket_id, sensor_id: sensorId, key };
      connections.set(websocket_id, data);
      if (ffmpegProcess[key] && stream.play) {
        console.log("new Client", key);
        console.log("Count Client", connections.size);
        const socket = connections.get(websocket_id);
        socket.connection.send(headerData[key], { binary: true });
        // setupFfmpegConnection(key, stream, ws, sensorId);
      }
      // if (!ffmpegProcess[key] && !stream.play) {
      setupFfmpegConnection(key, stream, ws, sensorId);
      // }
    }
  }
  function setupFfmpegConnection(key, stream, ws, sensorId) {
    //     const ffmpegArgs = [
    //       "-fflags",
    //       "+nobuffer",
    //       "-flags",
    //       "+low_delay",
    //       '-rtsp_transport', 'tcp',
    //       "-i",
    // // ffmpeg -fflags nobuffer -flags low_delay -rtsp_transport tcp -i 'rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wIqJoKhb3SfqmpZuFwZBpEDWMYrFU4LoU%2FzniWU93xEjSMZzy6ncv%2FC5TF7rjBKdxDF6SggGGbLVL0rDMle9i271aOV5uIZLout%2FgDlNozHVx30kEZKBaYZVhPvtZ0w9WvFVN%2FmG7FI4pM2ODe6b%2B947XW9e6knurwc6h5AShOU5mmnSbc6%2Fjg7CVCgLzHI0HR0UiIIatKDkzXKdazVpSSP' -pix_fmt yuv420p -s 640x480 -vcodec libvpx -r 2 -an 'http://49.0.82.234:8087'

    //       "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJcgp6pY%2BFc3FrxCs81tRj5a9FC4z2kzFSVBA0%2BoLZFk1mwUZaNRt3PBvucI1aKimz0c8jUpYP9BXnUxpT8MPhyyJZ5sk%2BxZcYyVFKqq4mV9VlcmALHpz3IBKw0OZVCLopVs8LtVTWykZIeLiclBoz8UzVtsEM%2Fyb77EOaQhP4Qmy0yVVxnKHGR3FgxBE1at2tEMnsFrqXatCGQw%2B9DLwLO",      //'rtsp://10.255.240.41:554/cam/realmonitor?channel=1&subtype=0&unicast=true&proto=Onvif',
    //       //'-framerate', '30', '-video_size', '640x480', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-b:v', '2000k', '-vprofile', 'baseline',
    //       // '-pix_fmt', 'yuv420p', '-vprofile', 'baseline',
    //     //   "-c:v",
    //     //   "copy",
    //     '-c:v', 'libx264',
    //       "-c:a",
    //       "aac",
    //       //'-an',  // ไม่มีเสียง
    //       "-f",
    //       "flv",
    //       "pipe:1",
    //     ];

    const ffmpegArgs = [
      //   "-hwaccel",
      //   "videotoolbox", // ใช้ Videotoolbox สำหรับการเร่งด้วยฮาร์ดแวร์
      "-fflags",
      "nobuffer", // ใช้ 'nobuffer' เพื่อลดการเก็บข้อมูลแบบบัฟเฟอร์
      "-flags",
      "low_delay", // ใช้ 'low_delay' เพื่อลดความล่าช้า
      "-rtsp_transport",
      "tcp", // เลือกการสื่อสารแบบ TCP สำหรับ RTSP เพื่อความเสถียร
      "-i",
      "rtsp://admin:%40Admin12345@192.168.26.37:554/unicast/c2/s0/live",
      // "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJcgp6pY%2BFc3FrxCs81tRj5a9FC4z2kzFSVBA0%2BoLZFk1mwUZaNRt3PBvucI1aKimz0c8jUpYP9BXnUxpT8MPhyyJZ5sk%2BxZcYyVFKqq4mV9VlcmALHpz3IBKw0OZVCLopVs8LtVTWykZIeLiclBoz8UzVtsEM%2Fyb77EOaQhP4Qmy0yVVxnKHGR3FgxBE1at2tEMnsFrqXatCGQw%2B9DLwLO",
      "-b:v",
      "1000k",
      "-tune",
      "zerolatency",
      "-preset",
      "ultrafast",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p", // กำหนดรูปแบบพิกเซลเป็น RGBA เพื่อความเข้ากันได้กับ WebGL
      "-s",
      "640x480", // กำหนดความละเอียดของวิดีโอเอาท์พุต
      "-f",
      "rawvideo", // กำหนดรูปแบบไฟล์เอาท์พุตเป็น raw video

      "-r",
      "6", // กำหนดอัตราเฟรม 25 เฟรมต่อวินาที
      "-an", // ไม่รวมเสียงในการสตรีม
      "http://localhost:8089/test", // ส่งเอาท์พุตไปยัง stdout สำหรับการจัดการใน Node.js
    ];
    if (!ffmpegProcess[key]) {
      a = 0;
      ffmpegProcess[key] = startFfmpeg(ffmpegArgs, key);
    }

    ws.on("close", (e) => handleWebSocketClose(key, sensorId, stream, ws));
    if (ffmpegProcess[key]) {
      ffmpegProcess[key].stdout.on("data", (data) =>
        handleFfmpegData(data, key, stream, ws)
      );
      ffmpegProcess[key].stderr.on("data", (data) =>
        console.log(`FFMPEG Log: ${data}`)
      );
      ffmpegProcess[key].stderr.on("error", (data) =>
        console.error(`FFMPEG error: ${data}`)
      );
    } else {
      ws.close();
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

    setTimeout(() => {
      const forsend = Array.from(connections.values()).filter(
        (x) => x.sensor_id == sensorId
      );
      if (!forsend.length && ffmpegProcess[key]) {
        ffmpegProcess[key].kill();
        delete ffmpegProcess[key];
        ws.removeAllListeners("close");
        stream.play = false;
      }
    }, 200);
  }

  function handleFfmpegData(data, key, stream, ws) {
    a++;
    // console.log(data);
    if (data.length < 1000) {
      const buffer = Buffer.from(data).toString("utf8");
      if (buffer.includes("FLV")) {
        headerData[key] = data;
      }
    }
    ws.send(data, { binary: true });
    stream.play = true;
  }
});
function startFfmpeg(args, key) {
  const process = spawn("ffmpeg", args, { detached: false });
  return process;
}

// ... โค้ดเหลือจากตัวอย่างของคุณ ...

server.listen(3007, () => {
  console.log("Server is running on port 3007");
});
