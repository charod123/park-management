const { GetLiveViewURL, GetEncodedDevice, PTZ_Control } = require('../configs/api');
const { api_host } = require('../configs/app');
const CameraMain = require('../models/camera_main.model');

const methods = {
    async getListPreset() {
        try {
            const getLive = new GetLiveViewURL();
            const getEncode = new GetEncodedDevice();
            const ptz = new PTZ_Control();
            ptz.host = api_host;
            getLive.host = api_host;
            getEncode.host = api_host;

            const getCameraMain = await CameraMain.findAll({
                raw: true,
                attributes: ['camera_main_name', 'camera_main_id'],
                where: {
                    flag: '1'
                },
                order: [['camera_main_name', 'ASC']]
            });
            const result = [];
            // const resultss = await getEncode.encodeDeviceList();
            const getCaemeraIndex = await getEncode.get_cameraIndexCodes(
                getCameraMain.map((e) => e.camera_main_name)
            );

            const conventCameraIndex = Object.keys(getCaemeraIndex);
            if (conventCameraIndex.length) {
                for (let ikeyMain = 0; ikeyMain < conventCameraIndex.length; ikeyMain++) {
                    const keyMain = conventCameraIndex[ikeyMain];

                    const keys = Object.keys(getCaemeraIndex[keyMain]);

                    const newResult = keys.map(async (key) => {
                        let rtspLink = '';
                        const respone = await getLive.get(getCaemeraIndex[keyMain][key], 1, 1);
                        if (respone) {
                            rtspLink = respone;
                            result.push({
                                rtspLink,
                                camera_sec_name: key,
                                camera_main_name: keyMain,
                                cameraIndex: getCaemeraIndex[keyMain][key]
                            });
                        }
                    });
                    await Promise.all(newResult);
                }
            }
            const sort = result.sort((a, b) => a.cameraIndex - b.cameraIndex);
            const newSort = sort.sort((a, b) => {
                const nameA = a.camera_main_name.toUpperCase(); // ignore upper and lowercase
                const nameB = b.camera_main_name.toUpperCase(); // ignore upper and lowercase
                if (nameA < nameB) {
                    return -1;
                }
                if (nameA > nameB) {
                    return 1;
                }

                // names must be equal
                return 0;
            });

            return newSort;
        } catch (error) {
            console.error(error);
            return [];
        }
    }
};

module.exports = {
    ...methods
};
