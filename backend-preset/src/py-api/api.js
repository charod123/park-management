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
                const hostname = this.host.replace('https://', '');
                const idx = url.indexOf(':');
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
    
}
class PTZ_Control extends HIKAPI {
    constructor(host, appkey = config.open_api_appkey, secret = config.open_api_secret) {
        super(host, appkey, secret);
    }

    async gotoPreset(cameraIndexCode, presetIndex, speed = 1) {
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
        // # "RUN_PATROL" (call patrol). The maximum size of the value in this
        // # field is 16 bits.
        const body = JSON.stringify({
            cameraIndexCode: cameraIndexCode.toString(),
            command: 'GOTO_PRESET',
            presetIndex: presetIndex,
            action: 0, // 0=start, 1=stop
            speed: speed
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
}

module.exports = {
    GetLiveViewURL,
    GetEncodedDevice,
    PTZ_Control
};
