const {
    returnSuccessRequest,
    returnForFailServerIsNotWhatHappened
} = require('../../../backend/src/helpers/defaultReturnStatus.helper');
const { PTZ_Control, apiMore } = require('../configs/api');
const { api_host, api_host_ex } = require('../configs/app');
const {
    returnForBadRequest,
    returnForCreateSuccess
} = require('../helpers/defaultReturnStatus.helper');
const {
    createImageHash,
    generateNewId,
    resizeBase64Image
} = require('../helpers/ultimate.helper');
const ImagePresetPtz = require('../models/image_preset_ptz.model');
const CameraSecondary = require('../models/camera_secondary.model');
const { getListPreset } = require('../services/preset.service');
const moment = require('moment');

// ฟังก์ชันสำหรับสร้าง hash จาก base64 string ของรูปภาพ

const methods = {
    async listPreset(req, res) {
        try {
            const newSort = await getListPreset();
            return returnSuccessRequest(
                res,
                [
                    ...newSort

                    // {
                    //     rtspLink:
                    //         'rtsp://zsecu.com:554/sms/HCPEurl/commonvideobiz_J3G4aJy0E6eEFszEuYECVXH2Rino2tCsyI4WwYly0wJcgp6pY%2BFc3FrxCs81tRj5a9FC4z2kzFSVBA0%2BoLZFk1mwUZaNRt3PBvucI1aKimz0c8jUpYP9BXnUxpT8MPhyyJZ5sk%2BxZcYyVFKqq4mV9VlcmALHpz3IBKw0OZVCLopVs8LtVTWykZIeLiclBoz8UzVtsEM%2Fyb77EOaQhP4Qmy0yVVxnKHGR3FgxBE1at2tEMnsFrqXatCGQw%2B9DLwLO',
                    //     camera_sec_name: 'OUT_03_PTZ',
                    //     camera_main_name: 'test',
                    //     cameraIndex: '69'
                    // }
                ],
                'get-list-ptz'
            );
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async searchPreset(req, res) {
        try {
            const { cameraIndexCode } = req.body;
            const ptz = new PTZ_Control();
            ptz.host = api_host;
            const searchPtz = await ptz.getListPresets(cameraIndexCode);
            if (searchPtz) {
                return returnForCreateSuccess(res, searchPtz, 'get list preset successfully');
            } else {
                return returnForBadRequest(res, 'add preset failed');
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async managePreet(req, res) {
        try {
            const { presetName, cameraIndexCode, presetIndex } = req.body;
            if (!presetName || !cameraIndexCode || !presetIndex) {
                return returnForBadRequest(
                    res,
                    'can not find !presetName || !cameraIndexCode || !presetIndex'
                );
            }
            if (presetName.length > 10) {
                return returnForBadRequest(res, 'presetName > 10');
            }
            const ptz = new PTZ_Control();
            ptz.host = api_host;
            const respone = await ptz.addPreset(cameraIndexCode, presetName, presetIndex);
            if (respone) {
                return returnForCreateSuccess(res, respone, 'create preset successfully');
            } else {
                return returnForBadRequest(res, 'add preset failed');
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async deletePreet(req, res) {
        try {
            const { cameraIndexCode, presetIndex } = req.body;
            if (!cameraIndexCode || !presetIndex) {
                return returnForBadRequest(
                    res,
                    'can not find !cameraIndexCode || !presetIndex'
                );
            }
            const ptz = new PTZ_Control();
            ptz.host = api_host;
            const respone = await ptz.deletePreset(cameraIndexCode, presetIndex);
            if (respone) {
                return returnForCreateSuccess(res, respone, 'delete preset successfully');
            } else {
                return returnForBadRequest(res, 'add preset failed');
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async controlPTZ(req, res) {
        try {
            const { command, speed, cameraIndexCode, presetIndex, action } = req.body;
            if (!command || !speed || !cameraIndexCode || !presetIndex || action == undefined) {
                return returnForBadRequest(
                    res,
                    'can not find !command || !speed || !cameraIndexCode || !presetIndex || !action'
                );
            }
            const ptz = new PTZ_Control();
            ptz.host = api_host;
            const respone = await ptz.gotoPreset(
                cameraIndexCode,
                presetIndex,
                speed,
                command,
                action
            );
            if (respone) {
                return returnSuccessRequest(res, respone, 'controlPTZ successfully');
            } else {
                return returnForBadRequest(res, 'controlPTZ failed');
            }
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
            // # "GOTO_PRESET" (call preset)
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async updateAndGetImage(req, res) {
        try {
            const { cameraIndex, camera_sec_name } = req.body;
            const apiGetImage = new apiMore();
            apiGetImage.host = api_host;
            const listGet = [];

            if (cameraIndex) {
                CameraSecondary.belongsTo(ImagePresetPtz, {
                    foreignKey: 'camera_sec_id',
                    targetKey: 'camera_sec_id'
                });

                listGet.push(
                    apiGetImage.getImage(cameraIndex),
                    CameraSecondary.findOne({
                        attributes: ['camera_sec_id', 'camera_sec_name', 'camera_type'],
                        include: [
                            {
                                attributes: [
                                    'image_id',
                                    'image_data',
                                    'hash_image_key',
                                    'update_at'
                                ],
                                model: ImagePresetPtz,
                                as: 'ImagePresetPtz',
                                required: false,
                                where: {
                                    flag: '1'
                                }
                            }
                        ],

                        where: {
                            camera_sec_name: camera_sec_name
                        }
                    }),
                    ImagePresetPtz.findOne({
                        attributes: ['image_id', 'image_data', 'hash_image_key', 'update_at'],
                        where: {
                            preset_name: camera_sec_name
                        }
                    })
                );
                const [getDataImage, getCameraSecondary, getModelImagePresetPtz] =
                    await Promise.all(listGet);

                if (getDataImage && typeof getDataImage == 'string') {
                    const text = await resizeBase64Image(getDataImage);
                    const replaceText = text.replace(/^data:image\/\w+;base64,/, '');
                    const newImage = 'data:image/jpeg;base64,' + replaceText;
                    const keyHash = createImageHash(newImage);

                    if (getModelImagePresetPtz) {
                        getModelImagePresetPtz.image_data = newImage;

                        getModelImagePresetPtz.hash_image_key = keyHash;
                        getModelImagePresetPtz.update_at =
                            moment().format('YYYY-MM-DD HH:mm:ss');

                        await getModelImagePresetPtz.save();

                        return returnSuccessRequest(
                            res,
                            'success',
                            'updateAndGetImage successfully'
                        );
                    }
                    if (getCameraSecondary) {
                        // ถ้าไม่มี image มาก่อน
                        if (!getCameraSecondary.ImagePresetPtz) {
                            const result = await createImage({
                                getDataImage: newImage,
                                getCameraSecondary,
                                keyHash
                            });
                            if (!result) {
                                return returnForBadRequest(
                                    res,
                                    ' add Image failed',
                                    'add Image failed'
                                );
                            }
                        } else {
                            // ถ้ามี image มาก่อน
                            if (!getCameraSecondary.ImagePresetPtz.image_id) {
                                return returnForBadRequest(
                                    res,
                                    ' can not find Image_id',
                                    'can not find Image_id'
                                );
                            }
                            const result = await updateImage({
                                getDataImage: newImage,
                                image_id: getCameraSecondary.ImagePresetPtz.image_id,
                                keyHash
                            });
                            if (!result) {
                                return returnForBadRequest(
                                    res,
                                    ' update Image failed',
                                    'update Image failed'
                                );
                            }
                        }

                        return returnSuccessRequest(
                            res,
                            'success',
                            'updateAndGetImage successfully'
                        );
                    }

                    return returnForBadRequest(
                        res,
                        ' getting image failed',
                        'updateAndGetImage failed'
                    );
                } else {
                    return returnForBadRequest(
                        res,
                        ' getting image failed',
                        'updateAndGetImage failed'
                    );
                }
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async getLinkLiveView(req, res) {
        try {
            const { cameraIndex } = req.body;
            const apiGetImage = new apiMore();
            apiGetImage.host = api_host_ex;
            const getLink = await apiGetImage.GetLiveViewURL(cameraIndex);
            if (getLink && 'url' in getLink) {
                return returnSuccessRequest(res, getLink);
            } else {
                return returnForBadRequest(
                    res,
                    ' getting link live view url failed',
                    'getting link live view url failed'
                );
            }
            console.log(getLink);
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
};

async function createImage({ getDataImage, getCameraSecondary, keyHash }) {
    try {
        const getNewCameraSecId2 = await generateNewId({
            prefix: 'image-',
            length: 4,
            model: ImagePresetPtz,
            columnName: 'image_id'
        });
        const res = await ImagePresetPtz.create({
            image_id: getNewCameraSecId2,
            image_data: getDataImage,
            create_at: moment().format('YYYY-MM-DD HH:mm:ss'),
            flag: '1',
            camera_sec_id: getCameraSecondary.camera_sec_id,
            camera_type: getCameraSecondary.camera_type,
            hash_image_key: keyHash
        });
        if (res) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        console.error(error);
        return false;
    }
}

async function updateImage({ getDataImage, image_id, keyHash }) {
    try {
        const res = await ImagePresetPtz.update(
            {
                image_data: getDataImage,
                update_at: moment().format('YYYY-MM-DD HH:mm:ss'),
                hash_image_key: keyHash
            },
            {
                where: {
                    image_id
                }
            }
        );
        if (res) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        console.error(error);
        return false;
    }
}
module.exports = { ...methods };
