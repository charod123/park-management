const {
    returnForBadRequest,
    returnForFailServerIsNotWhatHappened,
    returnForCreateSuccess,
    returnSuccessRequest
} = require('../helpers/defaultReturnStatus.helper');
const ultimateHelper = require('../helpers/ultimate.helper');
const CameraSecondary = require('../models/camera_secondary.model');
const CameraMain = require('../models/camera_main.model');
const CameraConfig = require('../models/camera_config.model');
const SiteMaster = require('../models/site_master.model');
const ZoneMaster = require('../models/zone_master.model');
const ImagePresetPtz = require('../models/image_preset_ptz.model');

const moment = require('moment');
const { Op } = require('sequelize');
const methods = {
    async getAll(req, res) {
        const { camera_sec_id } = req.query;
        try {
            const queryCameraSecondary = {
                flag: '1'
            };
            const queryCameraConfig = {
                flag: '1'
            };
            const queryCameraMain = {
                flag: '1'
            };
            const attributesCameraSecondary = [
                'camera_sec_id',
                'camera_sec_rtsp',
                'camera_sec_name',
                'camera_sec_hoststeam',
                'camera_sec_framerate',
                'camera_sec_bitrate',
                'create_at',
                'update_at',
                'delete_at',
                'flag',
                'camera_main_id',
                'camera_type'
            ];

            if (camera_sec_id) {
                const findOne = await CameraSecondary.findOne({
                    attributes: ['camera_main_id'],
                    where: { camera_sec_id }
                });
                if (findOne) {
                    queryCameraMain.camera_main_id = findOne.camera_main_id;
                }
            }
            const listGet = [
                CameraMain.findAll({
                    include: [
                        {
                            model: SiteMaster,
                            as: 'SiteMaster',
                            where: {
                                flag: '1'
                            }
                        }
                    ],
                    where: queryCameraMain,
                    order: [['camera_main_id', 'ASC']]
                }),
                CameraSecondary.findAll({
                    attributes: attributesCameraSecondary,
                    where: queryCameraSecondary,

                    order: [['camera_type', 'ASC']]
                }),
                ImagePresetPtz.findAll({
                    attributes: [
                        'image_id',
                        'camera_sec_id',
                        'camera_type',
                        'preset_name',
                        'hash_image_key'
                    ],
                    order: [['image_id', 'ASC']],
                    where: {
                        flag: '1'
                    }
                }),
                CameraConfig.findAll({
                    where: queryCameraConfig,
                    order: [['camera_config_id', 'ASC']],
                    include: [
                        {
                            model: ZoneMaster,
                            as: 'ZoneMaster',
                            where: {
                                flag: '1'
                            },
                            order: [['zone_name', 'ASC']]
                        }
                    ]
                })
            ];
            const [getCameraMain, getCameraSec, dataImagePresetPtz, getCameraConfig] =
                await Promise.all(listGet);
            const getImagePreset = dataImagePresetPtz.map((dataImage) => {
                const listConfig = getCameraConfig.filter(
                    (config) => config.image_id == dataImage.image_id
                );
                return {
                    image_id: ultimateHelper.getValueOrDefault(dataImage, 'image_id'),
                    camera_sec_id: ultimateHelper.getValueOrDefault(dataImage, 'camera_sec_id'),
                    camera_type: ultimateHelper.getValueOrDefault(dataImage, 'camera_type'),
                    preset_name: ultimateHelper.getValueOrDefault(dataImage, 'preset_name'),
                    hash_image_key: ultimateHelper.getValueOrDefault(
                        dataImage,
                        'hash_image_key'
                    ),
                    listConfig: listConfig.map((image) => {
                        return {
                            camera_config_id: ultimateHelper.getValueOrDefault(
                                image,
                                'camera_config_id'
                            ),
                            camera_polygan: ultimateHelper.getValueOrDefault(
                                image,
                                'camera_polygan'
                            ),
                            zone_id: ultimateHelper.getValueOrDefault(
                                image,
                                'ZoneMaster.zone_id'
                            ),

                            zone_name: ultimateHelper.getValueOrDefault(
                                image,
                                'ZoneMaster.zone_name'
                            ),

                            create_at: ultimateHelper.getValueOrDefault(
                                image,
                                'ZoneMaster.create_at'
                            ),

                            maxstack: ultimateHelper.getValueOrDefault(
                                image,
                                'ZoneMaster.maxstack'
                            ),
                            object_config: ultimateHelper.getValueOrDefault(
                                image,
                                'object_config'
                            )
                        };
                    }),
                    image_data: ''
                    // image_data: ultimateHelper.getValueOrDefault(dataImage, 'image_data')
                };
            });
            const mapData = getCameraMain.map((camMain) => {
                const listCamera = getCameraSec
                    .filter((dataSec) => dataSec.camera_main_id == camMain.camera_main_id)
                    .map((dataSec) => {
                        // map data zone

                        const listImage = getImagePreset.filter(
                            (match) => match.camera_sec_id == dataSec.camera_sec_id
                        );

                        return {
                            camera_sec_id: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_id'
                            ),
                            camera_sec_name: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_name'
                            ),
                            camera_sec_hoststeam: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_hoststeam'
                            ),
                            camera_sec_framerate: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_framerate'
                            ),

                            camera_sec_bitrate: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_bitrate'
                            ),
                            camera_type: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_type'
                            ),
                            camera_sec_rtsp: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_rtsp'
                            ),

                            listImage
                        };
                    });

                return {
                    camera_main_id: ultimateHelper.getValueOrDefault(camMain, 'camera_main_id'),
                    camera_main_name: ultimateHelper.getValueOrDefault(
                        camMain,
                        'camera_main_name'
                    ),
                    site_id: ultimateHelper.getValueOrDefault(camMain, 'site_id'),
                    site_name: ultimateHelper.getValueOrDefault(
                        camMain,
                        'SiteMaster.site_name'
                    ),
                    listCamera
                };
            });

            const sort = mapData.sort((a, b) => {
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

            returnSuccessRequest(res, sort, 'getCamera succeeds');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async addData(req, res) {
        try {
            const {
                // กล้อง
                site_id,
                camera_main_name,
                // กล้องสำรอง 1
                one_camera_sec_name,
                one_camera_sec_hoststeam,
                one_camera_sec_framerate,
                one_camera_sec_bitrate,
                one_camera_type,
                one_camera_sec_rtsp,
                // กล้องสำรอง 2
                two_camera_sec_name,
                two_camera_sec_hoststeam,
                two_camera_sec_framerate,
                two_camera_sec_bitrate,
                two_camera_type,
                two_camera_sec_rtsp
            } = req.body;
            if (!site_id || !camera_main_name || !one_camera_sec_name || !two_camera_sec_name) {
                return returnForBadRequest(
                    res,
                    'can not find site_id||!camera_main_name||!one_camera_sec_name||!two_camera_sec_name'
                );
            }

            const getNewCameraMainId = await ultimateHelper.generateNewId({
                prefix: 'cam-main-',
                length: 4,
                model: CameraMain,
                columnName: 'camera_main_id'
            });
            const getNewCameraSecId = await ultimateHelper.generateNewId({
                prefix: 'cam-sec-',
                length: 4,
                model: CameraSecondary,
                columnName: 'camera_sec_id'
            });
            if (getNewCameraMainId && getNewCameraSecId) {
                const createCameraMain = await CameraMain.create({
                    camera_main_id: getNewCameraMainId,
                    camera_main_name,
                    site_id,
                    flag: '1',
                    create_at: moment().format('YYYY-MM-DD HH:mm:ss')
                });

                if ('camera_main_id' in createCameraMain) {
                    const createCameraSecondary1 = await CameraSecondary.create({
                        camera_sec_id: getNewCameraSecId,
                        camera_sec_rtsp: one_camera_sec_rtsp || null,
                        camera_sec_name: one_camera_sec_name || null,
                        camera_sec_hoststeam: one_camera_sec_hoststeam || null,
                        camera_sec_framerate: one_camera_sec_framerate || null,
                        camera_sec_bitrate: one_camera_sec_bitrate || null,
                        camera_main_id: createCameraMain.camera_main_id,
                        camera_type: one_camera_type || null,
                        flag: '1',
                        create_at: moment().format('YYYY-MM-DD HH:mm:ss')
                    });

                    const getNewCameraSecId2 = await ultimateHelper.generateNewId({
                        prefix: 'cam-sec-',
                        length: 4,
                        model: CameraSecondary,
                        columnName: 'camera_sec_id'
                    });

                    const createCameraSecondary2 = await CameraSecondary.create({
                        camera_sec_id: getNewCameraSecId2,
                        camera_sec_rtsp: two_camera_sec_rtsp || null,
                        camera_sec_name: two_camera_sec_name || null,
                        camera_sec_hoststeam: two_camera_sec_hoststeam || null,
                        camera_sec_framerate: two_camera_sec_framerate || null,
                        camera_sec_bitrate: two_camera_sec_bitrate || null,
                        camera_main_id: createCameraMain.camera_main_id,
                        camera_type: two_camera_type || null,
                        flag: '1',
                        create_at: moment().format('YYYY-MM-DD HH:mm:ss')
                    });
                    return returnForCreateSuccess(
                        res,
                        { createCameraSecondary2, createCameraSecondary1 },
                        'createCamera successfully'
                    );
                } else {
                    return returnForBadRequest(res, 'createCamera filed');
                }
            } else {
                return returnForFailServerIsNotWhatHappened(res, 'generateNewId failed');
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async editData(req, res) {
        try {
            const {
                // กล้อง
                site_id,
                camera_main_id,
                camera_main_name,
                // กล้องสำรอง 1
                one_camera_sec_id,
                one_camera_sec_name,
                one_camera_sec_hoststeam,
                one_camera_sec_framerate,
                one_camera_sec_bitrate,
                one_camera_type,
                one_camera_sec_rtsp,

                // กล้องสำรอง 2
                two_camera_sec_id,
                two_camera_sec_name,
                two_camera_sec_hoststeam,
                two_camera_sec_framerate,
                two_camera_sec_bitrate,
                two_camera_type,
                two_camera_sec_rtsp
            } = req.body;
            if (
                !camera_main_id ||
                !one_camera_sec_id ||
                !two_camera_sec_id ||
                !site_id ||
                !camera_main_name ||
                !one_camera_sec_name ||
                !two_camera_sec_name
            ) {
                return returnForBadRequest(
                    res,
                    'can not find site_id||!camera_main_name||!one_camera_sec_name||!two_camera_sec_name'
                );
            }

            const createCameraMain = await CameraMain.update(
                {
                    camera_main_name,
                    site_id,
                    update_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        camera_main_id
                    }
                }
            );

            const updateCameraSecondary1 = await CameraSecondary.update(
                {
                    camera_sec_rtsp: one_camera_sec_rtsp || null,
                    camera_sec_name: one_camera_sec_name || null,
                    camera_sec_hoststeam: one_camera_sec_hoststeam || null,
                    camera_sec_framerate: one_camera_sec_framerate || null,
                    camera_sec_bitrate: one_camera_sec_bitrate || null,
                    camera_main_id: camera_main_id,
                    camera_type: one_camera_type || null,
                    update_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        camera_sec_id: one_camera_sec_id
                    }
                }
            );

            const updateCameraSecondary2 = await CameraSecondary.update(
                {
                    camera_sec_rtsp: two_camera_sec_rtsp || null,
                    camera_sec_name: two_camera_sec_name || null,
                    camera_sec_hoststeam: two_camera_sec_hoststeam || null,
                    camera_sec_framerate: two_camera_sec_framerate || null,
                    camera_sec_bitrate: two_camera_sec_bitrate || null,
                    camera_main_id: camera_main_id,
                    camera_type: two_camera_type || null,
                    update_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        camera_sec_id: two_camera_sec_id
                    }
                }
            );
            return returnForCreateSuccess(
                res,
                updateCameraSecondary2,
                'updateCamera successfully'
            );
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },

    async deleteData(req, res) {
        try {
            const {
                // กล้อง
                camera_main_id
            } = req.body;
            if (!camera_main_id) {
                return returnForBadRequest(res, 'can not find camera_main_id');
            }

            await CameraMain.update(
                {
                    flag: '0'
                },
                {
                    where: {
                        camera_main_id
                    }
                }
            );
            const getCameraSecId = await CameraSecondary.findAll({
                attributes: ['camera_sec_id'],
                where: {
                    camera_main_id
                }
            });
            if (getCameraSecId.length) {
                for (let i = 0; i < getCameraSecId.length; i++) {
                    const data = getCameraSecId[i];

                    await ImagePresetPtz.update(
                        {
                            flag: '0'
                        },
                        {
                            where: {
                                camera_sec_id: data.camera_sec_id
                            }
                        }
                    );
                }
            }
            await CameraSecondary.update(
                {
                    flag: '0'
                },
                {
                    where: {
                        camera_main_id
                    }
                }
            );

            return returnForCreateSuccess(res, 'delete successfully', 'delete successfully');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async matchZonePolygon(req, res) {
        try {
            const {
                // กล้อง
                // listZone,
                image_id,
                listImagePolygonPoints
            } = req.body;
            if (!listImagePolygonPoints.length && !image_id) {
                return returnForBadRequest(
                    res,
                    'can not find  listImagePolygonPoints and image_id'
                );
            }
            if (image_id) {
                const deleteImages = await CameraConfig.destroy({
                    where: {
                        image_id: image_id
                    }
                });
                console.log('จำนวนที่ลบ', deleteImages);
            } else {
                const deleteImages = await CameraConfig.destroy({
                    where: {
                        image_id: { [Op.in]: listImagePolygonPoints.map((e) => e.image_id) }
                    }
                });
                console.log('จำนวนที่ลบ', deleteImages);
            }
            if (listImagePolygonPoints.length) {
                const model = [
                    {
                        image_id: '',
                        listPolygon: [{ polygons: [], zone_id: '', object_config: '' }]
                    }
                ];

                for (let i = 0; i < listImagePolygonPoints.length; i++) {
                    const image = listImagePolygonPoints[i];
                    if (image.polygons && image.zone_id && image.image_id) {
                        const getNewCameraSecId2 = await ultimateHelper.generateNewId({
                            prefix: 'cam-conf-',
                            length: 4,
                            model: CameraConfig,
                            columnName: 'camera_config_id'
                        });
                        await CameraConfig.create({
                            camera_config_id: getNewCameraSecId2,
                            camera_polygan: image.polygons,

                            zone_id: image.zone_id,
                            image_id: image.image_id,
                            create_at: moment().format('YYYY-MM-DD HH:mm:ss'),
                            flag: '1',
                            object_config: image.object_config || null
                        });
                    }
                }
            } else {
                return returnForCreateSuccess(res, 'can not find listImagePolygonPoints');
            }
            return returnForCreateSuccess(
                res,
                'MatchCameraZone success',
                'delete successfully'
            );
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async updateImage(req, res) {
        try {
            const { camera_sec_id, camera_sec_image } = req.body;
            if (!camera_sec_id || !camera_sec_image) {
                return returnForBadRequest(res, 'can not find camera_sec_id camera_sec_image');
            }
            const findOne = await CameraSecondary.findOne({
                attributes: ['camera_sec_id', 'camera_type'],
                where: {
                    camera_sec_id
                }
            });
            if (findOne) {
                const getNewCameraSecId2 = await ultimateHelper.generateNewId({
                    prefix: 'image-',
                    length: 4,
                    model: ImagePresetPtz,
                    columnName: 'image_id'
                });
                const text = await ultimateHelper.resizeBase64Image(camera_sec_image);
                const replaceText = text.replace(/^data:image\/\w+;base64,/, '');
                const newImage = 'data:image/jpeg;base64,' + replaceText;

                const listQuery = [
                    ImagePresetPtz.create({
                        image_id: getNewCameraSecId2,
                        image_data: newImage,
                        create_at: moment().format('YYYY-MM-DD HH:mm:ss'),
                        flag: '1',
                        camera_sec_id: findOne.camera_sec_id,
                        camera_type: findOne.camera_type
                    })
                ];
                await Promise.all(listQuery);
            } else {
                return returnForBadRequest(res, 'can not find CameraSecondary');
            }
            return returnForCreateSuccess(res, 'update successfully', 'update successfully');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async getImageOnly(req, res) {
        try {
            const { image_id } = req.body;

            if (!image_id) {
                return returnForBadRequest(res, 'can not find image_id');
            }

            const getImage = await ImagePresetPtz.findOne({
                attributes: ['image_data'],
                where: {
                    image_id
                }
            });
            if (getImage) {
                return returnSuccessRequest(res, getImage, 'get image only successfully');
            } else {
                return returnForBadRequest(res, 'get image only failed');
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async checkUpdateImage(req, res) {
        try {
            const { hash_image_key } = req.body;

            // if (!hash_image_key) {
            //     return returnForBadRequest(res, 'can not find hash_image_key');
            // }
            await checkHashKeyNull();
            const getImage = await ImagePresetPtz.findOne({
                attributes: ['image_id'],
                where: {
                    hash_image_key
                }
            });
            if (getImage) {
                return returnSuccessRequest(
                    res,
                    { status: true },
                    'checkUpdateImage successfully'
                );
            } else {
                return returnSuccessRequest(
                    res,
                    { status: false },
                    'checkUpdateImage successfully'
                );
            }
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
};
async function checkHashKeyNull() {
    const checkNull = await ImagePresetPtz.findAll({
        attributes: ['image_id', 'image_data', 'hash_image_key'],
        where: {
            hash_image_key: null,
            flag: '1'
        }
    });
    for (let i = 0; i < checkNull.length; i++) {
        const dataImage = checkNull[i];
        const text = await ultimateHelper.resizeBase64Image(dataImage.image_data);
        const replaceText = text.replace(/^data:image\/\w+;base64,/, '');

        dataImage.image_data = 'data:image/jpeg;base64,' + replaceText;
        const keyHash = ultimateHelper.createImageHash(dataImage.image_data);
        dataImage.hash_image_key = keyHash;
        await dataImage.save();
    }
}

module.exports = { ...methods };
