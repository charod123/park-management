const { spawn } = require("child_process");
const axios = require("axios");
const ffmpegProcess = {};

async function getListPTZ() {
  const get = await axios.get(
    "http://49.0.81.128:9091/api/v1/main/api-preset/get-list-ptz"
  );
  if (get.status === 200) {
    const respone = get.data.response;
    const filter = respone.data.filter((x) => x.rtspLink);
    // const mockup = filter.map((data) => {
    //   return {
    //     // rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_TT8K4yBNkesuDQFi2g%2B0IcmQsaJhJToIvDiWUtxZerg3i2D%2BY8y5y067D3C8D%2BI4%2FqdlDghQMWHzC%2BDiSp512SZzoLXjo%2FRIIjlH4eMxLHSH9j0zllYowDVgFWFQgx%2FX%2FVy5Tt%2BlV38MdaCc%2FP1wFVzZUuQPe1fYT5zei5NYG3Uu9KCmubrHb59VMY7sIMvfFgUUNdgPJR6tOTbolk3v3%2BjbF5cpBnat%2FhI4wvsdl2%2BKGGlvY7qwV7bAP8pfr9j9",
    //     rtsp: data.rtspLink,
    //     steamId: data.camera_sec_name,
    //     bitrate: "100k",
    //     resolution: "640x480",
    //     hoststeam: "http://localhost:8089",
    //     // hoststeam: "http://container_gateway:8089",
    //     framerate: "6",
    //   };
    // });
    const mockup = [
      {
        // rtsp: "rtmp://203.151.232.151/live/PD_DDG_03",
        rtsp: "rtsp://admin:%40Admin12345@192.168.26.37:554/unicast/c2/s1/live",
        // rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJcgp6pY%2BFc3FrxCs81tRj5a9FC4z2kzFSVBA0%2BoLZFk1mwUZaNRt3PBvucI1aKimz0c8jUpYP9BXnUxpT8MPhyyJZ5sk%2BxZcYyVFKqq4mV9VlcmALHpz3IBKw0OZVCLopVs8LtVTWykZIeLiclBoz8UzVtsEM%2Fyb77EOaQhP4Qmy0yVVxnKHGR3FgxBE1at2tEMnsFrqXatCGQw%2B9DLwLO",
        steamId: "OUT_03_PTZ",
        bitrate: "1000k",
        resolution: "640x480",
        hoststeam: "http://localhost:8089",
        framerate: "6",
      },
      // {
      //   rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJbm5G5CxQycV5vBsr6RYCwTafty7Vj6EK8SEw8bP56nw1nDZwXye5UOw6Uq19vAugetVyYxT3I9TvLoSsGwg74RGOxtmr2l3MwfcC%2BTks3%2BOUORjmDuZS2YI4n3TPxO3AjBp1SbFyrG1td8IVRrdwT6lMTbXLJl9zQQFew3k9zppvcxd407X%2F7DNpvUq0Qt5un8oUyHXql6TyPQ6otzZRC",
      //   steamId: "OUT_01",
      //   bitrate: "1000k",
      //   resolution: "640x480",
      //   hoststeam: "http://localhost:8089",
      //   framerate: "6",
      // },
      // {
      //   rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wIWjWfwV3ZRpB%2BauAGA%2BFOE0J9nzbaHfX2Ki7alwO5EYkiLe5tuURY%2FE7D9jBniNuRXLgQXMBqVy%2BFtDrqpMz8Wtnw5Lv1wzxaeKUnH1uBVUnmT8CukT9otxjYfmqDqbPwruemJTTbfaMarolUql6QCpYlGrATBNo8XYMS4GimiACw1CJVScloVhMfePvQgMezxHm004D9RMlIQgchm1chc",
      //   steamId: "OUT_03",
      //   bitrate: "1000k",
      //   resolution: "640x480",
      //   hoststeam: "http://localhost:8089",
      //   framerate: "6",
      // },
      // {
      //   rtsp: "rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wKdiZjduuk5Ih%2B6H4SALWjMIciid6C021V3zjivY8MIWCV7MtFdvfFzhbv%2BijOThquKEN05YZtNNF2dBhxL7biWFuTTeArpCTELoG%2FUeheptdbVlzKbL4edI2HbdQZYWOh5FOGWYDpCMmsH8EEoHYFfyniHm4%2F5p4pk5%2B4%2Bu%2BAbgOdFqARXSTNpQXrgUIWYmKHWJr71SHzVO5t%2FheroRnKx",
      //   steamId: "IN_06",
      //   bitrate: "1000k",
      //   resolution: "640x480",
      //   hoststeam: "http://localhost:8089",
      //   framerate: "6",
      // },
    ];
    for (let i = 0; i < mockup.length; i++) {
      const data = mockup[i];
      if (i < 6) {
        runProcess(data);
      }
    }
  }
}
getListPTZ();

function setFunctionPlay(ffmpegProcess) {
  ffmpegProcess.play = {
    value: false,
    play() {
      this.value = true;
    },
    stop() {
      this.value = false;
    },
  };
}

function runProcess(data) {
  if (data.steamId) {
    const id = data.steamId;
    console.log(id);
    // rtmp
    // const ffmpegArgs = [
    //   //   "-hwaccel",
    //   //   "videotoolbox", // ใช้ Videotoolbox สำหรับการเร่งด้วยฮาร์ดแวร์
    //   "-fflags",
    //   "+nobuffer",
    //   "-flags",
    //   "+low_delay", // ใช้ 'low_delay' เพื่อลดความล่าช้า
    //   "-rtsp_transport",
    //   "tcp", // เลือกการสื่อสารแบบ TCP สำหรับ RTSP เพื่อความเสถียร
    //   "-i",
    //   `${data.rtsp}`, // ที่อยู่ URL ของสตรีม RTSP
    //   "-b:v",
    //   data.bitrate,
    //   "-c:v",
    //   "copy",
    //   "-c:a",
    //   "aac",
    //   "-f",
    //   "flv",
    //   data.hoststeam + "/" + id, // ส่งเอาท์พุตไปยัง stdout สำหรับการจัดการใน Node.js
    // ];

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
      `${data.rtsp}`, // ที่อยู่ URL ของสตรีม RTSP
      "-c:v",
      "libx264",
      // "-preset",
      // "veryfast",
      "-b:v",
      "100k",
      "-maxrate",
      "1000k",
      "-s",
      data.resolution, // กำหนดความละเอียดของวิดีโอเอาท์พุต
      "-r",
      data.framerate, // กำหนดอัตราเฟรม 25 เฟรมต่อวินาที
      "-an",
      "-f",
      "flv",
      "-qscale",
      "2",
      "-bufsize",
      "1024k",
      "-max_delay",
      "3",
      "-crf",
      "23",
      "-ar",
      "44100",
      data.hoststeam + "/" + id, // ส่งเอาท์พุตไปยัง stdout สำหรับการจัดการใน Node.js
    ];

    ffmpegProcess[id] = {};
    setFunctionPlay(ffmpegProcess[id]);
    if (ffmpegProcess[id].play.value == false) {
      ffmpegProcess[id].process = spawn("ffmpeg", ffmpegArgs, {
        detached: false,
      });
    }

    // รักษาการใช้งานของ ws ใน scope ปัจจุบัน
    function checkPlay() {
      if (!ffmpegProcess[id].play.value) {
        ffmpegProcess[id].play.play();
      }
    }
    ffmpegProcess[id].process.stdout.on("data", (data, i) => {
      console.log("data");
      checkPlay();
    });

    ffmpegProcess[id].process.stderr.on("data", (data) => {
      console.error(`FFMPEG Error: ${data}`);
      // ประมวลผลข้อมูลที่เกิดขึ้นใน stderr ของ ffmpeg
    });

    ffmpegProcess[id].process.on("exit", (code, signal) => {
      console.log("================================================");
      if (ffmpegProcess[id].play) {
        ffmpegProcess[id].play.stop();
      }
      if (code === 1) {
        console.error("RTSP stream exited with error");
        process.exit(0);
        // ...
      }
      process.exit(1);
    });
  }
}

setTimeout(() => {
  process.exit(1);
}, 5 * 60 * 1000);

// ffmpeg -fflags nobuffer -flags low_delay -rtsp_transport tcp -i 'rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wIqJoKhb3SfqmpZuFwZBpEDWMYrFU4LoU%2FzniWU93xEjSMZzy6ncv%2FC5TF7rjBKdxDF6SggGGbLVL0rDMle9i271aOV5uIZLout%2FgDlNozHVx30kEZKBaYZVhPvtZ0w9WvFVN%2FmG7FI4pM2ODe6b%2B947XW9e6knurwc6h5AShOU5mmnSbc6%2Fjg7CVCgLzHI0HR0UiIIatKDkzXKdazVpSSP' -pix_fmt rgba -s 1920x1080 -f rawvideo -r '6' -an 'http://49.0.82.234:8087'
// ffmpeg -fflags nobuffer -flags low_delay -rtsp_transport tcp -i 'rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wIqJoKhb3SfqmpZuFwZBpEDWMYrFU4LoU%2FzniWU93xEjSMZzy6ncv%2FC5TF7rjBKdxDF6SggGGbLVL0rDMle9i271aOV5uIZLout%2FgDlNozHVx30kEZKBaYZVhPvtZ0w9WvFVN%2FmG7FI4pM2ODe6b%2B947XW9e6knurwc6h5AShOU5mmnSbc6%2Fjg7CVCgLzHI0HR0UiIIatKDkzXKdazVpSSP' -pix_fmt yuv420p -s 640x480 -vcodec libvpx -r 2 -an 'http://49.0.82.234:8087'
