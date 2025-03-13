// const params = new URLSearchParams(window.location.search);
// const sensorId = params.get('sensorId');
// const dbName = params.get('dbName');
// console.log(sensorId);

// const initPlayer = () => {
//     if (new flvjs.isSupported()) {
//         const video = document.getElementById('videoIframe');

//         const flvPlayer = flvjs.createPlayer(
//             {
//                 type: 'flv',
//                 isLive: true,
//                 url: `ws://localhost:3002/${sensorId}/${dbName}`,
//                 cors: true,
//                 seekType: 'range'
//             },
//             { deferLoadAfterSourceOpen: false }
//         );

//         flvPlayer.attachMediaElement(video);
//         flvPlayer.load();
//         flvPlayer.play();
//         video.addEventListener('loadedmetadata', function () {
//             video.currentTime = video.duration; // ย้ายไปยังเวลาสุดท้ายของวิดีโอ
//         });
//     }
// }

document.addEventListener("DOMContentLoaded", function () {
    initPlayer();
});
const params = new URLSearchParams(window.location.search);
const sensorId = params.get('sensorId');
const dbName = params.get('dbName');
const user = params.get('user');
const pass = params.get('pass');
console.log(sensorId);

const initPlayer = async (id) => {
    let flvPlayer1 = null

    // const wsUri = `ws://localhost:3002/${sensorId}/${dbName}/msg`
    // const ws = new WebSocket(wsUri)
    // ws.onopen = function (e) {
    //     console.log('Client connected')
    //     ws.onmessage = function (msg) {
    //         console.log(msg.data);
    //         // decode stream
    //     }
    // }

    if (flvjs.isSupported()) {
        const video1 = document.getElementById('videoIframe');

        video1.addEventListener('ended', function () {
            flvPlayer1.unload();
            flvPlayer1.detachMediaElement();
            flvPlayer1.destroy();
            flvPlayer1 = null;
            // Initialize the player again

            setTimeout(() => {
                initPlayer();
            }, 1000);

            // ทำการกระทำอื่น ๆ ที่คุณต้องการเมื่อวิดิโอเล่นจบ
        });
        // video1.addEvenListener('updateend', function (err) {
        //     console.log(err);
        // });

        if (!flvPlayer1) {
            flvPlayer1 = flvjs.createPlayer({
                type: 'flv',
                isLive: true,
                // url: `ws://localhost:3008/${sensorId}/${dbName}/${user}/${pass}`,
                url: `ws://localhost:3007/${sensorId}/${dbName}/${user}/${pass}`,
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
            try {
                setTimeout(() => {
                    flvPlayer1.attachMediaElement(video1);
                    // video1.removeEventListener('sourceended', )
                    flvPlayer1.load();
                    flvPlayer1.play();


                    // flvPlayer1._msectl.on('ERROR', (e) => {
                    //     console.log(e);
                    // })

                    flvPlayer1.on(flvjs.Events.ERROR, function (event, data) {
                        console.log("Loading completed but video might not play.");
                        flvPlayer1.unload();
                        flvPlayer1.detachMediaElement();
                        flvPlayer1.destroy();
                        flvPlayer1 = null;
                        setTimeout(() => {
                            initPlayer();
                        }, 1000);

                    });
                    // flvPlayer1._msectl.e.onSourceEnded = () => {
                    //     console.log('object');

                    // }
                    // flvPlayer1._msectl._onSourceEnded = () => {
                    //     console.log('object');

                    // }
                    // console.log(  flvPlayer1._msectl.e);
                    // console.log(flvPlayer1._msectl.e.onSourceEnded((e, s) => { console.log(e, s) }));
                    // flvPlayer1._mediaElement.EventListener('sourceended', function (e) {
                    //     console.log(e);
                    //     // ทำอะไรที่คุณต้องการเมื่อเกิดเอเวนต์นี้
                    // });

                    // video1.addEventListener('sourceended', function(e) {
                    //     console.log(e);
                    //     // ทำอะไรที่คุณต้องการเมื่อเกิดเอเวนต์นี้
                    // });

                    // console.log(video1.on());
                }, 1000)

            } catch (error) {

                console.log(error);
            }
            // สมมติว่าคุณต้องการที่จะรับอีเวนต์จาก player แรก
        }

    }



}



