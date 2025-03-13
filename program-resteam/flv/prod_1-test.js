
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const { spawn } = require('child_process');
const path = require('path')
const fs = require('fs').promises;
const app = express();
const server = http.createServer(app);
const bcrypt = require('bcryptjs')

const wss = new WebSocket.Server({ server });

const connections = new Map();

// ... โค้ด streams, ffmpegProcess, dbname จากตัวอย่างของคุณ ...

let ffmpegProcess = {}
let backupFfmpeg = []
let streams = [
    {
        sensor_id: 'PD_BKE_01',
        ip_camara: '10.255.240.41:554',
        play: false
    },
    {
        sensor_id: 'PD_LSI_01',
        ip_camara: '10.255.240.34:554',
        play: false
    },
    {
        sensor_id: 'PD_BKM_01',
        ip_camara: '10.255.240.28:554',
        play: false
    },
    {
        sensor_id: 'PD_BKP_01',
        ip_camara: 'camera13',
        play: false
    },
    {
        sensor_id: 'PD_BKT_01',
        ip_camara: 'camera229',
        play: false
    },
    {
        sensor_id: 'PD_BSU_01',
        ip_camara: 'camera225',
        play: false
    },
    {
        sensor_id: 'PD_DDG_03',
        ip_camara: 'camera229',
        play: false
    }
]

const chkPassword = async (hash) => {
    const password = 'cctv@rtmp01';
    return await bcrypt.compare(password, hash);
}
async function loadStreams() {
    try {
        const rawData = await fs.readFile('/home/share/app-cam/keys.json', 'utf8');
        const parsedData = JSON.parse(rawData);
        streams = parsedData.keys.map(e => {
            return {
                sensor_id: e,
                ip_camara: 'camera13',
                play: false
            };
        });
    } catch (err) {
        console.error(err);
        // Handle the error as needed
    }
}
// loadStreams();
app.get('/funtion_camara.js', (req, res) => {
    res.sendFile(path.join(__dirname, './js/funtion_convent_h264_flv.js'));
});

app.get('/funtion_convent_h264_boardway.js', (req, res) => {
    res.sendFile(path.join(__dirname, './js/funtion_convent_h264_boardway.js'));
});

app.get('/Decoder.js', (req, res) => {
    res.sendFile(path.join(__dirname, './js/Decoder.js'));
});

app.get('/Player.js', (req, res) => {
    res.sendFile(path.join(__dirname, './js/Player.js'));
});
app.get('/YUVCanvas.js', (req, res) => {
    res.sendFile(path.join(__dirname, './js/YUVCanvas.js'));
});
app.get('/video', (req, res) => {
    res.sendFile(path.join(__dirname, './videoPlayer--flv.html'));
});
app.get('/avc.wasm', (req, res) => {
    res.sendFile(path.join(__dirname, './js/avc.wasm'));
});
app.get('/flvplayer.js', (req, res) => {
    res.sendFile(path.join(__dirname, './public/flvplayer.js'));
});
app.get('/flvplayer-control.js', (req, res) => {
    res.sendFile(path.join(__dirname, './public/flvplayer-control.js'));
});
app.get('/flvplayer-decoder-multiple.js', (req, res) => {
    res.sendFile(path.join(__dirname, './public/flvplayer-decoder-multiple.js'));
});

app.get('/flvplayer-decoder-baseline.js', (req, res) => {
    res.sendFile(path.join(__dirname, './public/flvplayer-decoder-baseline.js'));
});
let a_t = {}
let a = 0


wss.on('connection', async (ws, req) => {

    let stop_ = true
    let reset_count = 0
    const websocket_id = req.headers['sec-websocket-key'];
    const [sensorId, dbName, user, pass] = req.url.substr(1).split('/');
    const chk_pass = await chkPassword(pass)
    if (user !== 'dtcgps' || !chk_pass) {
        return ws.close();
    }
    if (sensorId) {


        const stream = streams.find(s => s.sensor_id == sensorId);

        if (stream && stream.ip_camara) {
            const key = 'e' + req.url.substr(1).split('/').slice(0, 2).join('');
            const data = { connection: ws, websocket_id, sensor_id: sensorId, key };
            connections.set(websocket_id, data);
            if (ffmpegProcess[key] && stream.play) {
                console.log('new Client', key);
                console.log('Count Client', connections.size);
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
            '-fflags', '+nobuffer',
            '-flags', '+low_delay',
            //'-rtsp_transport', 'tcp',
            "-i",
            `rtmp://203.151.232.141/live/${sensorId}`,
            //'rtsp://10.255.240.41:554/cam/realmonitor?channel=1&subtype=0&unicast=true&proto=Onvif',
            //'-framerate', '30', '-video_size', '640x480', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-b:v', '2000k', '-vprofile', 'baseline',
            // '-pix_fmt', 'yuv420p', '-vprofile', 'baseline',
            '-c:v', 'copy',
            '-c:a', 'copy',
            //'-an',  // ไม่มีเสียง
            '-f', 'flv',
            'pipe:1'
        ];

        if (!ffmpegProcess[key]) {
            a = 0
            ffmpegProcess[key] = startFfmpeg(ffmpegArgs, key);
        }

        ws.on('close', (e) => handleWebSocketClose(key, sensorId, stream, ws));
        if (ffmpegProcess[key]) {
            ffmpegProcess[key].stdout.on('data', (data) => handleFfmpegData(data, key, stream, ws));
            ffmpegProcess[key].stderr.on('data', (data) => console.error(`FFMPEG Log: ${data}`));
            ffmpegProcess[key].on('exit', (code) => {
                if (code === 1) {
                    console.error('RTSP stream exited with error');
                }
            });
        } else {
            ws.close();

        }

    }

    function startFfmpeg(args, key) {
        const process = spawn('ffmpeg', args, { detached: false });
        return process;
    }

    function handleWebSocketClose(key, sensorId, stream, ws) {
        connections.delete(websocket_id);
        // setTimeout(() => {
        //     console.log('disconnect');
        //     const forsend = Array.from(connections.values()).filter(x => x.sensor_id == sensorId);
        //     if (!forsend.length && ffmpegProcess[key]) {
        //         ffmpegProcess[key].kill();
        //         delete ffmpegProcess[key];
        //         ws.removeAllListeners('close');
        //         stream.play = false;
        //     }
        // }, 200)
    }

    function handleFfmpegData(data, key, stream, ws) {
        a++
        if (data.length < 1000) {
            const buffer = Buffer.from(data).toString('utf8');
            if (buffer.includes('FLV')) {
                a_t[key] = data
            }
        }
        ws.send(data, { binary: true });
        stream.play = true;
    }

});

// ... โค้ดเหลือจากตัวอย่างของคุณ ...

server.listen(3009, () => {
    console.log('Server is running on port 3009');
});
