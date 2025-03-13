const ImagePresetPtz = require('../models/image_preset_ptz.model');

const {
    returnForBadRequest,
    returnForCreateSuccess,
    returnSuccessRequest,
    returnForFailServerIsNotWhatHappened
} = require('../helpers/defaultReturnStatus.helper');
const moment = require('moment');
const ultimateHelper = require('../helpers/ultimate.helper');
const CameraConfig = require('../models/camera_config.model');
const CameraSecondary = require('../models/camera_secondary.model');
const CameraMain = require('../models/camera_main.model');
const methods = {
    async getAll(req, res) {
        try {
            const { preset } = req.query;
            const attributesImage = ['image_id', 'camera_sec_id', 'camera_type', 'preset_name'];
            if (preset && preset == 'true') {
                attributesImage.push('image_data');
            }
            CameraSecondary.belongsTo(CameraMain, {
                foreignKey: 'camera_main_id',
                targetKey: 'camera_main_id'
            });

            const listGet = [
                CameraSecondary.findAll({
                    attributes: ['camera_sec_id', 'camera_sec_name'],
                    include: [
                        {
                            model: CameraMain,
                            as: 'CameraMain',
                            attributes: ['camera_main_id', 'camera_main_name'],
                            where: {
                                flag: '1'
                            },
                            order: [['camera_main_id', 'ASC']]
                        }
                    ],
                    where: { flag: '1' }
                }),
                ImagePresetPtz.findAll({
                    attributes: attributesImage,
                    where: {
                        flag: '1',
                        camera_type: 'ptz'
                    }
                })
            ];
            const [dataCamera, dataPreset] = await Promise.all(listGet);
            const mapData = dataPreset.map((dataPreset) => {
                const find = dataCamera.find(
                    (x) => x.camera_sec_id == dataPreset.camera_sec_id
                );
                return {
                    image_id: ultimateHelper.getValueOrDefault(dataPreset, 'image_id'),
                    image_data: ultimateHelper.getValueOrDefault(dataPreset, 'image_data'),
                    camera_sec_id: ultimateHelper.getValueOrDefault(
                        dataPreset,
                        'camera_sec_id'
                    ),
                    camera_main_id: ultimateHelper.getValueOrDefault(
                        find,
                        'CameraMain.camera_main_id'
                    ),
                    camera_main_name: ultimateHelper.getValueOrDefault(
                        find,
                        'CameraMain.camera_main_name'
                    ),
                    camera_sec_name: ultimateHelper.getValueOrDefault(find, 'camera_sec_name'),
                    camera_type: ultimateHelper.getValueOrDefault(dataPreset, 'camera_type'),
                    preset_name: ultimateHelper.getValueOrDefault(dataPreset, 'preset_name')
                };
            });

            const sort = mapData.sort((a, b) => {
                if (a.camera_main_name && b.camera_main_name) {
                    const nameA = a.camera_main_name.toUpperCase(); // ignore upper and lowercase
                    const nameB = b.camera_main_name.toUpperCase(); // ignore upper and lowercase
                    if (nameA < nameB) {
                        return -1;
                    }
                    if (nameA > nameB) {
                        return 1;
                    }

                    // names must be equal
                }
                return 0;
            });

            return returnSuccessRequest(res, sort, 'getdataPreset');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async editData(req, res) {
        try {
            const { preset_name, camera_sec_id, image_data, image_id } = req.body;
            if (!preset_name || !camera_sec_id || !image_data || !image_id)
                return returnForBadRequest(
                    res,
                    'can not preset_name || !camera_sec_id || !image_data || !image_id'
                );
            const text = await ultimateHelper.resizeBase64Image(image_data);
            const replaceText = text.replace(/^data:image\/\w+;base64,/, '');
            const newImage = 'data:image/jpeg;base64,' + replaceText;
            const editZone = await ImagePresetPtz.update(
                {
                    preset_name: preset_name,
                    camera_sec_id: camera_sec_id,
                    image_data: newImage,
                    update_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        image_id
                    }
                }
            );
            return returnForCreateSuccess(res, editZone, 'editZone successfully');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async addData(req, res) {
        try {
            const { preset_name, camera_sec_id, image_data } = req.body;
            if (!preset_name || !camera_sec_id || !image_data)
                return returnForBadRequest(
                    res,
                    'can not find preset_name camera_sec_id image_data'
                );
            const getNewId = await ultimateHelper.generateNewId({
                prefix: 'image-',
                length: 4,
                model: ImagePresetPtz,
                columnName: 'image_id'
            });
            if (getNewId) {
                const text = await ultimateHelper.resizeBase64Image(image_data);
                const replaceText = text.replace(/^data:image\/\w+;base64,/, '');
                const newImage = 'data:image/jpeg;base64,' + replaceText;

                const createPreset = await ImagePresetPtz.create({
                    image_id: getNewId,
                    preset_name,
                    camera_sec_id,
                    image_data: newImage,
                    camera_type: 'ptz',
                    flag: '1',
                    create_at: moment().format('YYYY-MM-DD HH:mm:ss')
                });
                return returnForCreateSuccess(res, createPreset, 'createPreset successfully');
            } else {
                return returnForFailServerIsNotWhatHappened(res, 'generateNewId failed');
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },

    async deleteData(req, res) {
        try {
            const { image_id } = req.body;
            if (!image_id) {
                return returnForBadRequest(res, 'can not find  image_id');
            }

            await ImagePresetPtz.update(
                {
                    flag: '0',
                    delete_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        image_id
                    }
                }
            );

            await CameraConfig.update(
                {
                    flag: '0',
                    delete_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        image_id
                    }
                }
            );
            return returnForCreateSuccess(
                res,
                'deleteImage successfully',
                'deleteImage successfully'
            );
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
};
module.exports = { ...methods };
