const moment = require('moment');
const ImagePresetPtz = require('../models/image_preset_ptz.model');
const { getListPreset } = require('../services/preset.service');
const CameraSecondary = require('../models/camera_secondary.model');
const { Op } = require('sequelize');
const { apiMore } = require('../configs/api');
const { api_host } = require('../configs/app');
async function updateImage() {
    // console.log('expiryConnection length = ', pgConnection.size);
    try {
        const newSort = await getListPreset();

        const apiGetImage = new apiMore();
        apiGetImage.host = api_host;
        for (let i = 0; i < newSort.length; i++) {
            const data = newSort[i];
            const listGet = [];
            if (data.cameraIndex) {
                listGet.push(
                    apiGetImage.getImage(data.cameraIndex),
                    ImagePresetPtz.findOne({
                        where: {
                            preset_name: data.camera_sec_name
                        }
                    })
                );
                const [getDataImage, getModelImage] = await Promise.all(listGet);
                console.log(getDataImage);
            }
        }
    } catch (error) {
        console.error(error);
    }
}

module.exports = { updateImage };
