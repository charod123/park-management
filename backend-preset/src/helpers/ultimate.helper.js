const jwt = require('jsonwebtoken');
const fs = require('fs');
const crypto = require('crypto');
const {
    returnForVerifyTokenError,
    returnForBadRequest
} = require('./defaultReturnStatus.helper');
const sharp = require('sharp');
const methods = {
    access_token_verify(req, res, next) {
        // let token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiVUVWTy0wMDAwMSIsInVzZXJncm91cF9pZCI6IlVHLTAwMDAxIiwib3duZXJfaWQiOiJPV04tMjAwMDIiLCJ1c2VyX2xvZ2luIjoiZGV2YWRtaW4iLCJ1c2VyX25hbWUiOiJkZXYgYWRtaW4iLCJ1c2VyX3Bhc3N3b3JkIjoiaTUxNmo1bDVwNHc1IiwidXNlcl9sYW5ndWFnZSI6InRoIiwidXNlcl9zZXgiOiJNIiwiaWF0IjoxNzA5ODA2Njc2LCJleHAiOjE3MTIzOTg2NzZ9.ztMlNkWSFmJpKXb1-EhUwL-1YxAE4Nd2_4IjiaXaB30`;
        let token = req.headers['x-access-token'] || req.headers['authorization'];
        let checkBearer = 'Bearer ';
        if (!token) {
            return returnForVerifyTokenError(res, 'Unauthorized: Token not provided');
        }

        if (token) {
            if (token.startsWith(checkBearer)) {
                token = token.slice(checkBearer.length, token.length);
            }
            jwt.verify(token, process.env.SECRET_KEY, async (err, decoded) => {
                if (err) {
                    return returnForVerifyTokenError(res, 'Falied to authenticate.');
                } else {
                    // console.log(decoded)
                    req.decoded = decoded;
                    next();
                }
            });
        } else {
            return returnForVerifyTokenError(res);
        }
    },
    getValueOrDefault(obj, path, defaultValue = null) {
        try {
            const result = path.split('.').reduce((acc, key) => acc[key], obj);
            return result !== undefined && result !== null ? result : defaultValue;
        } catch (error) {
            return defaultValue;
        }
    },

    async generateNewId({ prefix, length, model, columnName }) {
        const MaxId = await model.max(columnName); // 'UG-00002'
        const lengthNew = length + prefix.length;
        if (MaxId) {
            const lastId = parseInt(MaxId.substring(prefix.length), 10);
            const newId = prefix + String(lastId + 1).padStart(lengthNew - prefix.length, '0');
            return newId;
        } else {
            // ถ้าไม่มี MaxId ในตาราง ให้สร้าง id แรกโดยใช้ prefix และเติม '1' ตามด้วย '0' ตามความยาวที่กำหนด
            const newId = prefix + '1'.padStart(lengthNew - prefix.length, '0');
            return newId;
        }
    },
    checkBody(req, bodys = [], type = []) {
        const data = req.body;
        let check = true;
        for (let i = 0; i < bodys.length; i++) {
            const body = bodys[i];
            if (!(body in data) || typeof data[body] != type[i]) {
                check = false;
            }
        }
        return check;
    },
    // checkBody(req, requiredFields = [],type = []) {
    //     return requiredFields.every((field) => field in req.body&&  typeof field[body] != type[i]);
    // },

    checkLengthArray(array = []) {
        if (!array.length) {
            return false;
        } else {
            return true;
        }
    },
    checkAllSelectInList(array = []) {
        const newArray = array.map((item) => item.toString());
        if (newArray.some((item) => item.includes('99999')) || newArray.includes('all')) {
            return true;
        } else {
            return false;
        }
    },
    async getStatusMaster() {
        const statusMaster = require('../../models/ultimate/statusMaster.model');
        const statusMasters = await statusMaster.findAll();
        return statusMasters;
    },
    createImageHash(base64Image) {
        // แปลง base64 string เป็น buffer
        const buffer = Buffer.from(base64Image, 'base64');

        // สร้าง hash จาก buffer
        const hash = crypto.createHash('sha256').update(buffer).digest('hex');
        return hash;
    },

    async resizeBase64Image(base64Str, width = 1600, height = 900) {
        try {
            // แปลง base64 string เป็น Buffer
            const base64Data = base64Str.replace(/^data:image\/\w+;base64,/, '');

            // แปลง base64 string ที่ได้แก้ไขแล้วเป็น Buffer
            const originalBuffer = Buffer.from(base64Data, 'base64');

            console.log('Original Buffer Length:', originalBuffer.length); // แสดงขนาดเดิม

            const resizedBuffer = await sharp(originalBuffer).jpeg({ quality: 15 }).toBuffer();

            console.log('Resized Buffer Length:', resizedBuffer.length); // แสดงขนาดหลังการปรับขนาด
            // แปลงกลับเป็น base64 string
            return resizedBuffer.toString('base64');
        } catch (error) {
            console.error('Error resizing the image:', error);
            return base64Str;
        }
    }
};

module.exports = {
    ...methods
};
