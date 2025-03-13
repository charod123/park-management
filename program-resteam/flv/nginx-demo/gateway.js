const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ noServer: true });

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
        sensor_id: 'PD_DDG_04',
        ip_camara: 'camera229',
        play: false
    },
    {
        sensor_id: 'PD_DDG_03',
        ip_camara: 'camera229',
        play: false
    },
    {
        sensor_id: 'PD_DDG_02',
        ip_camara: 'camera229',
        play: false
    },
    {
        sensor_id: 'PD_BKA_01',
        ip_camara: 'camera229',
        play: false
    },
    {
        sensor_id: 'PD_DDG_01',
        ip_camara: 'camera229',
        play: false
    },
]
let a_t = {}

wss.on('connection', (ws, request, client) => {
    const cameraId = request.url.split('/'); // แยก camera-id ออกมาจาก URL
    console.log(`Client connected for camera: ${cameraId}`);

    for (let i = 0; i < streams.length; i++) {
        const stream = streams[i];
        if (cameraId[1] == stream.sensor_id) {
            ws.on('message', message => {
                const buffer = Buffer.from(message).toString('utf8');
                if (message.length < 1000) {
                    if (buffer.includes('FLV')) {
                        a_t[key] = message
                    }
                }
                console.log(`Received message from client1: ${buffer}`);
            });
        }

    }

    // คุณสามารถสร้าง logic ในการส่งข้อมูลจากกล้องที่ตรงกับ cameraId ไปยัง client ที่เชื่อมต่อมา
});

server.on('upgrade', (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, ws => {
        wss.emit('connection', ws, request);
    });
});

server.listen(3333, () => {
    console.log('Listening on port 3333');
});
