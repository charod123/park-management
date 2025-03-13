const { Sequelize, Op } = require('sequelize');
const {
    returnForBadRequest,
    returnForCreateSuccess,
    returnSuccessRequest,
    returnForFailServerIsNotWhatHappened
} = require('../helpers/defaultReturnStatus.helper');
const moment = require('moment');
const ultimateHelper = require('../helpers/ultimate.helper');
const methods = {
    async getAll(req, res) {
        try {
            const SiteMaster = require('../models/site_master.model');
            const dataSiteMaster = await SiteMaster.findAll({
                where: {
                    flag: '1'
                },
                order: [['site_name', 'ASC']]
            });
            return returnSuccessRequest(res, dataSiteMaster, 'getdataSiteMaster');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async editData(req, res) {
        try {
            const SiteMaster = require('../models/site_master.model');
            const { site_name, site_id } = req.body;
            if (!site_name || !site_id)
                return returnForBadRequest(res, 'can not find site_name site_id');

            const editZone = await SiteMaster.update(
                {
                    site_name: site_name,
                    update_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        site_id: site_id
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
            const SiteMaster = require('../models/site_master.model');
            const { site_name } = req.body;
            if (!site_name) return returnForBadRequest(res, 'can not find site_name');
            const getNewId = await ultimateHelper.generateNewId({
                prefix: 'site-',
                length: 4,
                model: SiteMaster,
                columnName: 'site_id'
            });
            if (getNewId) {
                const createZone = await SiteMaster.create({
                    site_id: getNewId,
                    site_name: site_name,
                    flag: '1',
                    create_at: moment().format('YYYY-MM-DD HH:mm:ss')
                });
                return returnForCreateSuccess(res, createZone, 'createZone successfully');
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
            const SiteMaster = require('../models/site_master.model');
            const CameraMain = require('../models/camera_main.model');
            const { site_id } = req.body;
            if (!site_id) return returnForBadRequest(res, 'can not find site_id');

            const deleteZone = await SiteMaster.update(
                {
                    flag: '0',
                    delete_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        site_id: site_id
                    }
                }
            );
            const deleteCamera = await CameraMain.update(
                {
                    flag: '0',
                    delete_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        site_id: site_id
                    }
                }
            );

            return returnForCreateSuccess(res, deleteZone, 'deleteZone successfully');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
};
module.exports = { ...methods };
