const axios = require('axios');
const uuid = require('uuid');
const CryptoJS = require('crypto-js');
const https = require('https');
const config = require('../configs/app');
class HIKAPI {
    constructor(host, appkey, secret) {
        this.host = host;
        this.appkey = appkey;
        this.secret = secret;
    }

    async send(method, accept, contenttype, body, path) {
        const guid = uuid.v4();
        const UTC = String(Date.now());

        const header = `${method}\n${accept}\n${contenttype}\nx-ca-key:${this.appkey}\nx-ca-nonce:${guid}\nx-ca-timestamp:${UTC}\n${path}`;
        const secret = CryptoJS.enc.Utf8.parse(this.secret);
        const header_bytes = CryptoJS.enc.Utf8.parse(header);
        const signature = CryptoJS.enc.Base64.stringify(
            CryptoJS.HmacSHA256(header_bytes, secret)
        );

        const url = `${this.host}${path}`;

        try {
            const response = await axios({
                method: method.toLowerCase(),
                url: url,
                data: body,
                headers: {
                    Accept: accept,
                    'Content-Type': contenttype,
                    'x-ca-key': this.appkey,
                    'x-ca-timestamp': UTC,
                    'x-ca-nonce': guid,
                    'x-ca-signature': signature,
                    'x-ca-signature-headers': 'x-ca-key,x-ca-timestamp,x-ca-nonce'
                },
                // Disable SSL verification for demo purposes only, NOT recommended for production
                httpsAgent: new https.Agent({ rejectUnauthorized: false })
            });
            return response.data;
        } catch (error) {
            console.error(error);
            return null;
        }
    }
}

class GetLiveViewURL extends HIKAPI {
    constructor(host, appkey = config.open_api_appkey, secret = config.open_api_secret) {
        super(host, appkey, secret);
    }

    async get(cameraIndexCode, streamType = 0, transmode = 0) {
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString(),
            streamType: streamType,
            protocol: 'rtsp_s',
            transmode: transmode
        });

        const path = '/artemis/api/video/v1/cameras/previewURLs';
        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            if (response.code == 0) {
                const url = response.data.url.replace('rtsp://', '');
                const idx = url.indexOf(':');
                const hostname = this.host.replace('https://', '');
                return `rtsp://${hostname}${url.substring(idx)}`;
            }
        } catch (error) {
            console.error(error);
        }
        return null;
    }
}
class GetEncodedDevice extends HIKAPI {
    constructor(host, appkey = config.open_api_appkey, secret = config.open_api_secret) {
        super(host, appkey, secret);
    }

    async encodeDeviceList(pageNo = 1, pageSize = 100) {
        console.log(config);
        const body = JSON.stringify({
            pageNo: pageNo,
            pageSize: pageSize
        });

        const path = '/artemis/api/resource/v1/encodeDevice/encodeDeviceList';
        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            return response.code == 0 ? response.data : {};
        } catch (error) {
            console.error(error);
        }
        return {};
    }

    async encodeDeviceListCameras(pageNo = 1, pageSize = 100) {
        try {
            const body = JSON.stringify({
                pageNo: pageNo,
                pageSize: pageSize,
                deviceType: 'encodeDevice'
            });
            const path = '/artemis/api/resource/v1/cameras';

            const msg = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );

            if (msg && parseInt(msg['code']) === 0) {
                return msg['data'];
            }
        } catch (error) {
            console.error(error);
        }
        return {};
    }

    async get_cameraIndexCodes(cameraids, keys_name = 'PTZ') {
        let encodeDevIndexCode = {};
        let cameraIndexCodes = {};
        const r = await this.encodeDeviceList();
        if (r && r.list) {
            r.list.forEach((_r) => {
                const textReplace = (_r['encodeDevName'] || '').trim();
                if (cameraids.includes(textReplace)) {
                    encodeDevIndexCode[_r['encodeDevIndexCode']] = textReplace;
                }
            });
        }
        const rCameras = await this.encodeDeviceListCameras();
        if (rCameras && rCameras.list) {
            rCameras.list.forEach((_r) => {
                if (Object.keys(encodeDevIndexCode).includes(_r['encodeDevIndexCode'])) {
                    if (!cameraIndexCodes[encodeDevIndexCode[_r['encodeDevIndexCode']]]) {
                        cameraIndexCodes[encodeDevIndexCode[_r['encodeDevIndexCode']]] = {
                            [_r['cameraName']]: _r['cameraIndexCode']
                        };
                    } else {
                        cameraIndexCodes[encodeDevIndexCode[_r['encodeDevIndexCode']]][
                            _r['cameraName']
                        ] = _r['cameraIndexCode'];
                    }
                }
            });
        }
        return cameraIndexCodes;
    }
}
class apiMore extends HIKAPI {
    constructor(host, appkey = config.open_api_appkey, secret = config.open_api_secret) {
        super(host, appkey, secret);
    }
    async getImage(cameraIndexCode) {
        const body = JSON.stringify({
            streamType: 1, // main stream  1 // sub streams
            cameraIndexCode: cameraIndexCode.toString()
        });

        const path = '/artemis/api/video/v1/camera/capture'; // This path might vary
        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            if (response.code == 0) {
                // Assuming response contains a list of presets in its data field
                return response.data;
            }
        } catch (error) {
            console.error(error);
        }
        return [];
    }
    async GetLiveViewURL(cameraIndexCode) {
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString(),
            streamType: 1, // main stream  1 // sub streams
            protocol: 'websocket',
            transmode: 1,
            requestWebsocketProtocol: 0
        });

        const path = '/artemis/api/video/v1/cameras/previewURLs'; // This path might vary
        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            if (response.code == 0 && response.data.url) {
                const text = response.data.url.split('/sms');
                const hostname = this.host.replace('https://', '');
                response.data.url = `ws://${hostname}:559/sms${text[1]}`;
                // Assuming response contains a list of presets in its data field
                return response.data;
            }
        } catch (error) {
            console.error(error);
        }
        return [];
    }
}
class PTZ_Control extends HIKAPI {
    constructor(host, appkey = config.open_api_appkey, secret = config.open_api_secret) {
        super(host, appkey, secret);
    }
    async getListPresets(cameraIndexCode) {
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString()
        });

        const path = '/artemis/api/video/v1/presets/searches'; // This path might vary
        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            if (response.code == 0) {
                // Assuming response contains a list of presets in its data field
                return response.data;
            }
        } catch (error) {
            console.error(error);
        }
        return [];
    }
    async gotoPreset(
        cameraIndexCode,
        presetIndex,
        speed = 1,
        command = 'GOTO_PRESET',
        action = 0
    ) {
        // # PTZ control commands (case insensitive):
        // # "LEFT" (pan left),
        // # "RIGHT" (pan right),
        // # "UP" (tilt up),
        // # "DOWN" (tilt down),
        // # "ZOOM_IN" (zoom in),
        // # "ZOOM_OUT" (zoom out),
        // # "LEFT_UP" (pan left and tilt up),
        // # "LEFT_DOWN" (pan left and tilt down),
        // # "RIGHT_UP" (pan right and tilt up),
        // # "RIGHT_DOWN" (pan right and tilt down),
        // # "FOCUS_NEAR" (focus +),
        // # "FOUCS_FAR" (focus -),
        // # "IRIS_ENLARGE" (iris +),
        // # "IRIS_REDUCE" (iris -),
        // # "GOTO_PRESET" (call preset),
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString(),
            command: command.toString(),
            presetIndex: Number(presetIndex),
            action: Number(action), // 0=start, 1=stop
            speed: Number(speed)
        });

        const path = '/artemis/api/video/v1/ptzs/controlling';
        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            return response.code == 0;
        } catch (error) {
            console.error(error);
        }
        return false;
    }
    async addPreset(cameraIndexCode, presetName, presetIndex) {
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString(),
            presetName: presetName.toString(),
            presetIndex: Number(presetIndex)
        });
        const path = '/artemis/api/video/v1/presets/addition';

        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            return response.code == 0;
        } catch (error) {
            console.error(error);
        }
        return false;
    }
    async deletePreset(cameraIndexCode, presetIndex) {
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString(),
            presetIndex: Number(presetIndex)
        });
        const path = '/artemis/api/video/v1/presets/deletion';

        try {
            const response = await this.send(
                'POST',
                'application/json',
                'application/json;charset=UTF-8',
                body,
                path
            );
            return response.code == 0;
        } catch (error) {
            console.error(error);
        }
        return false;
    }
}

module.exports = {
    GetLiveViewURL,
    GetEncodedDevice,
    PTZ_Control,
    apiMore
};
