const {
    returnForFailServerIsNotWhatHappened,
    returnSuccessRequest
} = require('../helpers/defaultReturnStatus.helper');
const ultimateHelper = require('../helpers/ultimate.helper');
const { Op } = require('sequelize');
const ImagePresetPtz = require('../models/image_preset_ptz.model');
function groupBy(list, keyGetter) {
    const map = new Map();
    list.forEach((item) => {
        const key = keyGetter(item);
        const collection = map.get(key);
        if (!collection) {
            map.set(key, [item]);
        } else {
            collection.push(item);
        }
    });
    return map;
}
// const grouped = groupBy(pets, pet => pet.type);

function getZone(tower) {
    const zones = [];
    for (let towerIndex = 0; towerIndex < tower.listCamera.length; towerIndex++) {
        const towerData = tower.listCamera[towerIndex];

        for (let conIndex = 0; conIndex < towerData.listConfig.length; conIndex++) {
            const config = towerData.listConfig[conIndex];
            const keys = Object.keys(config);
            for (let keyIndex = 0; keyIndex < keys.length; keyIndex++) {
                const key = keys[keyIndex];
                const mapZoneId = config[key].map((e) => e.zone_id);
                zones.push(...mapZoneId);
            }
        }
    }
    return zones;
}
const methods = {
    async getAll(req, res) {
        try {
            const CameraMain = require('../models/camera_main.model');
            const CameraSecondary = require('../models/camera_secondary.model');
            const CameraConfig = require('../models/camera_config.model');
            const SiteMaster = require('../models/site_master.model');
            const ZoneMaster = require('../models/zone_master.model');
            const attributesSite = ['site_id', 'site_name'];
            const attributesZone = ['zone_id', 'zone_name', 'maxstack'];
            const attributesCameraMain = ['camera_main_id', 'camera_main_name', 'site_id'];
            const attributesCameraSecondary = [
                'camera_sec_id',
                'camera_sec_rtsp',
                'camera_sec_name',
                'camera_sec_hoststeam',
                'camera_sec_framerate',
                'camera_sec_bitrate',
                'camera_main_id',
                'camera_type'
            ];
            const attributesCameraConfig = [
                'camera_config_id',
                'camera_polygan',
                'image_id',
                'zone_id',
                'object_config'
            ];

            SiteMaster.belongsTo(CameraMain, {
                foreignKey: 'site_id',
                targetKey: 'site_id'
            });

            CameraMain.belongsTo(CameraSecondary, {
                foreignKey: 'camera_main_id',
                targetKey: 'camera_main_id'
            });

            const listGet = [
                SiteMaster.findAll({
                    attributes: attributesSite,
                    raw: true,
                    where: {
                        flag: '1'
                    }
                }),
                ZoneMaster.findAll({
                    attributes: attributesZone,
                    raw: true,
                    where: {
                        flag: '1'
                    }
                }),
                CameraConfig.findAll({
                    attributes: attributesCameraConfig,
                    include: [
                        {
                            model: ZoneMaster,
                            as: 'ZoneMaster',
                            attributes: attributesZone,
                            required: true,
                            where: {
                                flag: '1'
                            }
                        }
                    ],
                    where: {
                        flag: '1'
                    },
                    order: [['camera_config_id', 'ASC']]
                }),
                SiteMaster.findAll({
                    attributes: attributesSite,
                    where: {
                        flag: '1'
                    },
                    include: [
                        {
                            model: CameraMain,
                            as: 'CameraMain',
                            attributes: attributesCameraMain,
                            where: {
                                flag: '1'
                            },
                            order: [['camera_main_id', 'ASC']]
                        }
                    ]
                }),

                CameraSecondary.findAll({
                    attributes: attributesCameraSecondary,
                    raw: true,
                    where: {
                        flag: '1'
                    },
                    order: [['camera_type', 'ASC']]
                }),
                ImagePresetPtz.findAll({
                    order: [['image_id', 'ASC']],
                    where: {
                        flag: '1'
                    }
                })
            ];
            const [
                getMasterSite,
                getMasterZone,
                getFristCameraConfig,
                getFristAllData,
                getCameraSecondary,
                getImagePresetPtz
            ] = await Promise.all(listGet);

            const getCameraConfig = getFristCameraConfig.map((matchData) => {
                return {
                    image_id: ultimateHelper.getValueOrDefault(matchData, 'image_id'),
                    camera_config_id: ultimateHelper.getValueOrDefault(
                        matchData,
                        'camera_config_id'
                    ),
                    camera_polygan: ultimateHelper.getValueOrDefault(
                        matchData,
                        'camera_polygan'
                    ),
                    zone_id: ultimateHelper.getValueOrDefault(matchData, 'ZoneMaster.zone_id'),

                    zone_name: ultimateHelper.getValueOrDefault(
                        matchData,
                        'ZoneMaster.zone_name'
                    ),

                    maxstack: ultimateHelper.getValueOrDefault(
                        matchData,
                        'ZoneMaster.maxstack'
                    ),
                    object_config: ultimateHelper.getValueOrDefault(matchData, 'object_config')
                };
            });

            const getAllData = getFristAllData.map((matchData) => {
                return {
                    camera_main_id: ultimateHelper.getValueOrDefault(
                        matchData,
                        'CameraMain.camera_main_id'
                    ),
                    camera_main_name: ultimateHelper.getValueOrDefault(
                        matchData,
                        'CameraMain.camera_main_name'
                    ),
                    site_id: ultimateHelper.getValueOrDefault(matchData, 'site_id'),
                    site_name: ultimateHelper.getValueOrDefault(matchData, 'site_name')
                };
            });

            const mainResult = [];
            for (let i = 0; i < getMasterSite.length; i++) {
                const site = getMasterSite[i];
                // หาเสา
                const findCameraTower = getAllData.filter((x) => x['site_id'] == site.site_id);
                site.listTowers = [];
                for (let ict = 0; ict < findCameraTower.length; ict++) {
                    const tower = findCameraTower[ict];
                    // หากล้องรอง ptz & main
                    const filterCameraSecondary = getCameraSecondary.filter(
                        (x) => x.camera_main_id == tower['camera_main_id']
                    );
                    tower.listCamera = [];
                    for (let i = 0; i < filterCameraSecondary.length; i++) {
                        const cameraSecondary = filterCameraSecondary[i];
                        // หา config กล้อง
                        cameraSecondary.listConfig = [];
                        tower.listCamera.push(cameraSecondary);
                        const filterImagePresetPtz = getImagePresetPtz.filter(
                            (x) => x.camera_sec_id == cameraSecondary.camera_sec_id
                        );
                        const keyPreset = {};
                        for (let ix = 0; ix < filterImagePresetPtz.length; ix++) {
                            const cameraImage = filterImagePresetPtz[ix];
                            keyPreset[cameraImage.preset_name] = [];
                            const filterCameraConfig = getCameraConfig.filter(
                                (x) => x.image_id == cameraImage.image_id
                            );
                            for (let ixl = 0; ixl < filterCameraConfig.length; ixl++) {
                                const cameraConfig = filterCameraConfig[ixl];
                                keyPreset[cameraImage.preset_name].push({
                                    camera_config_id: cameraConfig.camera_config_id,
                                    camera_polygan: cameraConfig.camera_polygan,
                                    camera_sec_id: cameraImage.camera_sec_id,
                                    camera_type: cameraImage.camera_type,
                                    object_config: cameraConfig.object_config,
                                    zone_id: cameraConfig.zone_id,
                                    maxstack: cameraConfig.maxstack,
                                    zone_name: cameraConfig.zone_name
                                });
                            }
                            cameraSecondary.listConfig.push(keyPreset);
                        }
                    }
                    site.listTowers.push(tower);
                }
                mainResult.push(site);
            }
            const zones = [];

            for (let zone = 0; zone < getMasterZone.length; zone++) {
                const dataZone = getMasterZone[zone];
                const filterTower = [];
                const dataNewZone = {};
                dataNewZone[dataZone.zone_name] = {};
                dataNewZone[dataZone.zone_name].maxstack = dataZone.maxstack;
                dataNewZone[dataZone.zone_name].towers = [];

                for (let main = 0; main < mainResult.length; main++) {
                    const data = mainResult[main];
                    for (let icc = 0; icc < data.listTowers.length; icc++) {
                        const tower = data.listTowers[icc];
                        const towerData = {};
                        const zoneTower = getZone(tower);
                        if (zoneTower.includes(dataZone.zone_id)) {
                            const keyTower = tower.camera_main_name;
                            towerData[keyTower] = {};

                            for (let ix = 0; ix < tower.listCamera.length; ix++) {
                                const camera = tower.listCamera[ix];
                                const keyCamera = camera.camera_sec_name;
                                towerData[keyTower][keyCamera] = [];
                                const bodyPreset = {};
                                for (let ic = 0; ic < camera.listConfig.length; ic++) {
                                    const config = camera.listConfig[ic];
                                    const keys = Object.keys(config);
                                    for (let ikey = 0; ikey < keys.length; ikey++) {
                                        const key = keys[ikey];

                                        const mapZoneId = config[key].map((e) => e.zone_id);
                                        if (mapZoneId.includes(dataZone.zone_id)) {
                                            bodyPreset[key] = [];
                                            for (let ixx = 0; ixx < config[key].length; ixx++) {
                                                const configNew = config[key][ixx];
                                                if (
                                                    configNew &&
                                                    configNew.zone_id == dataZone.zone_id
                                                ) {
                                                    const newPolygon = [];

                                                    if (
                                                        Array.isArray(configNew.camera_polygan)
                                                    ) {
                                                        const mapNew =
                                                            configNew.camera_polygan.map(
                                                                (point) => {
                                                                    return {
                                                                        x: point.x / 1600,
                                                                        y: point.y / 900
                                                                    };
                                                                }
                                                            );
                                                        newPolygon.push(...mapNew);
                                                    }

                                                    if (configNew.camera_type == 'main') {
                                                        towerData[keyTower][keyCamera].push({
                                                            ltype: 'polygon',
                                                            atype: 'stack',
                                                            object_config:
                                                                configNew.object_config,
                                                            data: newPolygon
                                                        });
                                                    } else {
                                                        // configNew.data = [];
                                                        // configNew.ltype = 'polygon';
                                                        // configNew.atype = 'stack';
                                                        // configNew.data = newPolygon;
                                                        // configNew.object_config =
                                                        //     configNew.object_config;
                                                        bodyPreset[key].push({
                                                            ltype: 'polygon',
                                                            atype: 'stack',
                                                            object_config:
                                                                configNew.object_config,
                                                            data: newPolygon
                                                        });

                                                        // delete configNew.camera_polygan;
                                                        // delete configNew.camera_sec_id;
                                                        // delete configNew.zone_id;
                                                        // delete configNew.zone_name;
                                                        // delete configNew.maxstack;
                                                        // delete configNew.zone_id;
                                                    }
                                                }
                                            }
                                        }
                                        // loop ข้อมูล config เสร็จ
                                    }
                                    // if (!('null' in config)) {
                                    //     towerData[keyTower][keyCamera].push(config);
                                    // }
                                }
                                if (Object.keys(bodyPreset).length) {
                                    towerData[keyTower][keyCamera].push(bodyPreset);
                                }
                            }
                            filterTower.push(towerData);
                        }
                    }
                }
                dataNewZone[dataZone.zone_name].towers = filterTower;
                zones.push(dataNewZone);
            }
            return returnSuccessRequest(res, zones, 'success');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
    // async getAll(req, res) {
    //     try {
    //         const CameraMain = require('../models/camera_main.model');
    //         const CameraSecondary = require('../models/camera_secondary.model');
    //         const CameraConfig = require('../models/camera_config.model');
    //         const SiteMaster = require('../models/site_master.model');
    //         const ZoneMaster = require('../models/zone_master.model');

    //         const attributesSite = ['site_id', 'site_name'];
    //         const attributesZone = ['zone_id', 'zone_name', 'maxstack'];
    //         const attributesCameraMain = ['camera_main_id', 'camera_main_name', 'site_id'];
    //         const attributesCameraSecondary = [
    //             'camera_sec_id',
    //             'camera_sec_rtsp',
    //             'camera_sec_name',
    //             'camera_sec_hoststeam',
    //             'camera_sec_framerate',
    //             'camera_sec_bitrate',
    //             'camera_main_id',
    //             'camera_type'
    //         ];
    //         const attributesCameraConfig = [
    //             'camera_config_id',
    //             'camera_polygan',
    //             'image_id',
    //             'zone_id',
    //             'object_config'
    //         ];

    //         SiteMaster.belongsTo(CameraMain, {
    //             foreignKey: 'site_id',
    //             targetKey: 'site_id'
    //         });

    //         CameraMain.belongsTo(CameraSecondary, {
    //             foreignKey: 'camera_main_id',
    //             targetKey: 'camera_main_id'
    //         });

    //         const listGet = [
    //             SiteMaster.findAll({
    //                 attributes: attributesSite,
    //                 raw: true,
    //                 where: {
    //                     flag: '1'
    //                 }
    //             }),
    //             ZoneMaster.findAll({
    //                 attributes: attributesZone,
    //                 raw: true,
    //                 where: {
    //                     flag: '1'
    //                 }
    //             }),
    //             CameraConfig.findAll({
    //                 attributes: attributesCameraConfig,
    //                 include: [
    //                     {
    //                         model: ZoneMaster,
    //                         as: 'ZoneMaster',
    //                         attributes: attributesZone,
    //                         required: true,
    //                         where: {
    //                             flag: '1'
    //                         }
    //                     }
    //                 ],
    //                 where: {
    //                     flag: '1'
    //                 },
    //                 order: [['camera_config_id', 'ASC']]
    //             }),
    //             SiteMaster.findAll({
    //                 attributes: attributesSite,
    //                 where: {
    //                     flag: '1'
    //                 },
    //                 include: [
    //                     {
    //                         model: CameraMain,
    //                         as: 'CameraMain',
    //                         attributes: attributesCameraMain,
    //                         where: {
    //                             flag: '1'
    //                         },
    //                         order: [['camera_main_id', 'ASC']]
    //                     }
    //                 ]
    //             }),

    //             CameraSecondary.findAll({
    //                 attributes: attributesCameraSecondary,
    //                 raw: true,
    //                 where: {
    //                     flag: '1'
    //                 },
    //                 order: [['camera_type', 'ASC']]
    //             }),
    //             ImagePresetPtz.findAll({
    //                 order: [['image_id', 'ASC']],
    //                 where: {
    //                     flag: '1'
    //                 }
    //             })
    //         ];
    //         const [
    //             getMasterSite,
    //             getMasterZone,
    //             getFristCameraConfig,
    //             getFristAllData,
    //             getCameraSecondary,
    //             getImagePresetPtz
    //         ] = await Promise.all(listGet);

    //         const getCameraConfig = getFristCameraConfig.map((matchData) => {
    //             return {
    //                 image_id: ultimateHelper.getValueOrDefault(matchData, 'image_id'),
    //                 camera_config_id: ultimateHelper.getValueOrDefault(
    //                     matchData,
    //                     'camera_config_id'
    //                 ),
    //                 camera_polygan: ultimateHelper.getValueOrDefault(
    //                     matchData,
    //                     'camera_polygan'
    //                 ),
    //                 zone_id: ultimateHelper.getValueOrDefault(matchData, 'ZoneMaster.zone_id'),

    //                 zone_name: ultimateHelper.getValueOrDefault(
    //                     matchData,
    //                     'ZoneMaster.zone_name'
    //                 ),

    //                 maxstack: ultimateHelper.getValueOrDefault(
    //                     matchData,
    //                     'ZoneMaster.maxstack'
    //                 ),
    //                 object_config: ultimateHelper.getValueOrDefault(matchData, 'object_config')
    //             };
    //         });

    //         const getAllData = getFristAllData.map((matchData) => {
    //             return {
    //                 camera_main_id: ultimateHelper.getValueOrDefault(
    //                     matchData,
    //                     'CameraMain.camera_main_id'
    //                 ),
    //                 camera_main_name: ultimateHelper.getValueOrDefault(
    //                     matchData,
    //                     'CameraMain.camera_main_name'
    //                 ),
    //                 site_id: ultimateHelper.getValueOrDefault(matchData, 'site_id'),
    //                 site_name: ultimateHelper.getValueOrDefault(matchData, 'site_name')
    //             };
    //         });

    //         const mainResult = [];
    //         for (let i = 0; i < getMasterSite.length; i++) {
    //             const site = getMasterSite[i];
    //             // หาเสา
    //             const findCameraTower = getAllData.filter((x) => x['site_id'] == site.site_id);
    //             site.listTowers = [];
    //             for (let ict = 0; ict < findCameraTower.length; ict++) {
    //                 const tower = findCameraTower[ict];
    //                 // หากล้องรอง ptz & main
    //                 const filterCameraSecondary = getCameraSecondary.filter(
    //                     (x) => x.camera_main_id == tower['camera_main_id']
    //                 );
    //                 tower.listCamera = [];
    //                 for (let i = 0; i < filterCameraSecondary.length; i++) {
    //                     const cameraSecondary = filterCameraSecondary[i];
    //                     // หา config กล้อง
    //                     cameraSecondary.listConfig = [];
    //                     tower.listCamera.push(cameraSecondary);
    //                     const filterImagePresetPtz = getImagePresetPtz.filter(
    //                         (x) => x.camera_sec_id == cameraSecondary.camera_sec_id
    //                     );
    //                     for (let ix = 0; ix < filterImagePresetPtz.length; ix++) {
    //                         const cameraImage = filterImagePresetPtz[ix];
    //                         const keyPreset = {};
    //                         keyPreset[cameraImage.preset_name] = [];
    //                         const filterCameraConfig = getCameraConfig.filter(
    //                             (x) => x.image_id == cameraImage.image_id
    //                         );
    //                         for (let ixl = 0; ixl < filterCameraConfig.length; ixl++) {
    //                             const cameraConfig = filterCameraConfig[ixl];
    //                             keyPreset[cameraImage.preset_name].push({
    //                                 camera_config_id: cameraConfig.camera_config_id,
    //                                 camera_polygan: cameraConfig.camera_polygan,
    //                                 camera_sec_id: cameraImage.camera_sec_id,
    //                                 camera_type: cameraImage.camera_type,
    //                                 object_config: cameraConfig.object_config,
    //                                 zone_id: cameraConfig.zone_id,
    //                                 maxstack: cameraConfig.maxstack,
    //                                 zone_name: cameraConfig.zone_name
    //                             });
    //                         }
    //                         cameraSecondary.listConfig.push(keyPreset);
    //                     }
    //                 }
    //                 site.listTowers.push(tower);
    //             }
    //             mainResult.push(site);
    //         }
    //         const zones = [];
    //         for (let zone = 0; zone < getMasterZone.length; zone++) {
    //             const dataZone = getMasterZone[zone];
    //             const data = {};
    //             data[dataZone.zone_name] = {};
    //             data[dataZone.zone_name].maxstack = dataZone.maxstack;

    //             const filterTower = [];
    //             for (let i = 0; i < mainResult.length; i++) {
    //                 const site = mainResult[i];
    //                 for (let t = 0; t < site.listTowers.length; t++) {
    //                     const tower = site.listTowers[t];
    //                     const towerData = {};
    //                     const dataCameraList = tower.listCamera.filter((x3) =>
    //                         x3.listConfig.some((xxx) => {
    //                             const keys = Object.keys(xxx);
    //                             if (keys.length) {
    //                                 return xxx[keys[0]].some(
    //                                     (xl) => xl.zone_id == dataZone.zone_id
    //                                 );
    //                             } else {
    //                                 return false;
    //                             }
    //                         })
    //                     );

    //                     if (dataCameraList.length) {
    //                         const keyTower = tower.camera_main_name;
    //                         towerData[keyTower] = {};
    //                         for (let ix = 0; ix < tower.listCamera.length; ix++) {
    //                             const camera = tower.listCamera[ix];
    //                             const keyCamera = camera.camera_sec_name;
    //                             towerData[keyTower][keyCamera] = [];
    //                             for (let ic = 0; ic < camera.listConfig.length; ic++) {
    //                                 const config = camera.listConfig[ic];
    //                                 const keys = Object.keys(config);
    //                                 for (let ikey = 0; ikey < keys.length; ikey++) {
    //                                     const key = keys[ikey];
    //                                     for (let ixx = 0; ixx < config[key].length; ixx++) {
    //                                         const configNew = config[key][ixx];
    //                                         if (configNew) {
    //                                             const newPolygon = Array.isArray(
    //                                                 configNew.camera_polygan
    //                                             )
    //                                                 ? configNew.camera_polygan.map((point) => {
    //                                                       if (point.x) {
    //                                                           point.x = point.x / 1600;
    //                                                       }
    //                                                       if (point.y) {
    //                                                           point.y = point.y / 900;
    //                                                       }
    //                                                       return point;
    //                                                   })
    //                                                 : [];

    //                                             if (configNew.camera_type == 'main') {
    //                                                 const body = {
    //                                                     ltype: 'polygon',
    //                                                     atype: 'stack',
    //                                                     object_config: configNew.object_config,
    //                                                     data: newPolygon
    //                                                 };
    //                                                 towerData[keyTower][keyCamera].push(body);
    //                                             } else {
    //                                                 delete configNew.camera_polygan;
    //                                                 delete configNew.camera_sec_id;
    //                                                 delete configNew.zone_id;
    //                                                 delete configNew.zone_name;
    //                                                 delete configNew.maxstack;
    //                                                 delete configNew.zone_id;
    //                                                 configNew.ltype = 'polygon';
    //                                                 configNew.atype = 'stack';
    //                                                 configNew.data = newPolygon;
    //                                             }
    //                                         }
    //                                     }
    //                                 }
    //                                 if (!('null' in config)) {
    //                                     towerData[keyTower][keyCamera].push(config);
    //                                 }
    //                             }
    //                         }
    //                         filterTower.push(towerData);
    //                     }
    //                 }
    //             }
    //             data[dataZone.zone_name].towers = filterTower;
    //             zones.push(data);
    //         }
    //         returnSuccessRequest(res, zones, 'getCamera succeeds');
    //     } catch (error) {
    //         console.error(error);
    //         return returnForFailServerIsNotWhatHappened(res);
    //     }
    // }
};

module.exports = { ...methods };
