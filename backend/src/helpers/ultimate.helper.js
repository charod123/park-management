
const methods = {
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
    }
};

module.exports = {
    ...methods
};
