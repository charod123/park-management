const flvPlayers = {};
const initPlayer1 = () => {
  if (flvjs.isSupported()) {
    const video = document.getElementById("videoIframe");
    video.addEventListener("ended", function (e) {
      setTimeout(() => {
        const id = ["videoIframe"];
        for (let i = 0; i < id.length; i++) {
          flvPlayers[id[i]].unload();
          flvPlayers[id[i]].detachMediaElement();
          flvPlayers[id[i]].destroy();
          delete flvPlayers[id[i]];
          initPlayer1(id[i]);
        }
      }, 1000);
      video.addEventListener("error", function () {
        //console.error('Video error:', video.error);
      });
      // video.addEventListener(,()=>{})
      // Initialize the player again
      // ทำการกระทำอื่น ๆ ที่คุณต้องการเมื่อวิดิโอเล่นจบ
    });
    if (video) {
      //console.log(`ws://${_data.ip_camera}:3008/${_data.pump_detail.control_id}/m0009_water/dtcgps/$2a$12$E2rxY0ssFicMIhD8CyX5UuT2PzZb7jRmzYLCtPmh7JC5CZ3riyDCO`);
      flvPlayers["name"] = flvjs.createPlayer({
        // url: `ws://localhost:3007/${_data.sensor_value_water.id}/${dbname}_water/dtcgps/$2a$12$E2rxY0ssFicMIhD8CyX5UuT2PzZb7jRmzYLCtPmh7JC5CZ3riyDCO`,
        type: 'flv',
        isLive: true,
        url: `ws://localhost:8088`,       
        // url: `ws://localhost:3007/${sensorId}/${dbName}/${user}/${pass}`,
        //  url: `ws://localhost:3008/${sensorId}/${dbName}`,
        enableWorker: true,
        enableStashBuffer: false,
        deferLoadAfterSourceOpen: true,
        withCredentials: true,
        // duration: 0,
        // screenshot: true,
        // autoCleanupSourceBuffer: true,
        // autoCleanupMinBackwardDuration: 3 * 60,
        // autoCleanupMaxBackwardDuration: 1 * 60,
        maxBufferSize: 10 * 1000 * 1000,
        debug: true,
        lowLatencyMode: true
      });

      flvPlayers["name"].attachMediaElement(video);
      flvPlayers["name"].load();
      flvPlayers["name"].play();
      flvPlayers["name"].on(flvjs.Events.ERROR, function (event, data, e) {
        if (event === "MediaError") {
          //console.log(e);
          // setTimeout(() => {
          //   const id = ["videoIframe"];
          //   for (let i = 0; i < id.length; i++) {
          //     flvPlayers[id[i]].unload();
          //     flvPlayers[id[i]].detachMediaElement();
          //     flvPlayers[id[i]].destroy();
          //     delete flvPlayers[id[i]];
          //     initPlayer1(id[i]);
          //   }
          // }, 500);
        }
      });
    }
  }
};
initPlayer1();
