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

const moment = require('moment');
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
            if (!camera_sec_id) {
                attributesCameraSecondary.push('camera_sec_image');
            }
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
                CameraConfig.findAll({
                    include: [
                        {
                            model: ZoneMaster,
                            as: 'ZoneMaster',
                            where: {
                                flag: '1'
                            }
                        }
                    ],
                    where: queryCameraConfig,
                    order: [['camera_config_id', 'ASC']]
                })
            ];
            const [getCameraMain, getCameraSec, getCameraConfig] = await Promise.all(listGet);

            const mapData = getCameraMain.map((camMain) => {
                const listCamera = getCameraSec
                    .filter((dataSec) => dataSec.camera_main_id == camMain.camera_main_id)
                    .map((dataSec) => {
                        // map data zone

                        const listConfig = getCameraConfig.filter(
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
                            camera_sec_image: ultimateHelper.getValueOrDefault(
                                dataSec,
                                'camera_sec_image'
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

                            listConfig: listConfig.map((matchData) => {
                                return {
                                    camera_config_id: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'camera_config_id'
                                    ),
                                    camera_polygan: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'camera_polygan'
                                    ),
                                    zone_id: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'ZoneMaster.zone_id'
                                    ),

                                    zone_name: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'ZoneMaster.zone_name'
                                    ),

                                    create_at: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'ZoneMaster.create_at'
                                    ),

                                    maxstack: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'ZoneMaster.maxstack'
                                    ),
                                    object_config: ultimateHelper.getValueOrDefault(
                                        matchData,
                                        'object_config'
                                    )
                                };
                            })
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

            returnSuccessRequest(res, mapData, 'getCamera succeeds');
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
                one_camera_sec_image,
                // กล้องสำรอง 2
                two_camera_sec_name,
                two_camera_sec_hoststeam,
                two_camera_sec_framerate,
                two_camera_sec_bitrate,
                two_camera_type,
                two_camera_sec_rtsp,
                two_camera_sec_image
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
                        camera_sec_image: one_camera_sec_image || null,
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
                        camera_sec_image: two_camera_sec_image || null,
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
                        createCameraSecondary2,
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
                // one_camera_sec_image,
                // กล้องสำรอง 2
                two_camera_sec_id,
                two_camera_sec_name,
                two_camera_sec_hoststeam,
                two_camera_sec_framerate,
                two_camera_sec_bitrate,
                two_camera_type,
                two_camera_sec_rtsp
                // two_camera_sec_image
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
                    // camera_sec_image: one_camera_sec_image || null,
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
                    // camera_sec_image: two_camera_sec_image || null,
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
                camera_sec_id,
                listPolygonPoints
            } = req.body;
            if (!camera_sec_id) {
                return returnForBadRequest(res, 'can not find   camera_sec_id');
            }

            if (listPolygonPoints.length) {
                await CameraConfig.destroy({
                    where: {
                        camera_sec_id
                    }
                });
                for (let i = 0; i < listPolygonPoints.length; i++) {
                    const point = listPolygonPoints[i];
                    if (point.polygons && point.zone_id) {
                        const getNewCameraSecId2 = await ultimateHelper.generateNewId({
                            prefix: 'cam-conf-',
                            length: 4,
                            model: CameraConfig,
                            columnName: 'camera_config_id'
                        });
                        await CameraConfig.create({
                            camera_config_id: getNewCameraSecId2,
                            camera_polygan: point.polygons,
                            zone_id: point.zone_id,
                            create_at: moment().format('YYYY-MM-DD HH:mm:ss'),
                            flag: '1',
                            camera_sec_id,
                            object_config: point.object_config || null
                        });
                    }
                }
            } else {
                await CameraConfig.destroy({
                    where: {
                        camera_sec_id
                    }
                });
            }
            return returnForCreateSuccess(res, 'MatchCameraZone 0 ', 'delete successfully');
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

            await CameraSecondary.update(
                {
                    camera_sec_image
                },
                {
                    where: {
                        camera_sec_id
                    }
                }
            );

            return returnForCreateSuccess(res, 'update successfully', 'update successfully');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
};

module.exports = { ...methods };
