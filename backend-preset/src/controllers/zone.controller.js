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
            const ZoneMaster = require('../models/zone_master.model');
            const dataZoneMaster = await ZoneMaster.findAll({
                where: {
                    flag: '1'
                },
                order: [['zone_name', 'ASC']]
            });
            return returnSuccessRequest(res, dataZoneMaster, 'getdataZoneMaster');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async editData(req, res) {
        try {
            const ZoneMaster = require('../models/zone_master.model');
            const { zone_name, maxstack, zone_id } = req.body;
            if (!zone_name || !zone_id)
                return returnForBadRequest(res, 'can not find zone_name zone_id');

            const editZone = await ZoneMaster.update(
                {
                    zone_name: zone_name,
                    maxstack: maxstack,
                    update_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        zone_id: zone_id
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
            const ZoneMaster = require('../models/zone_master.model');
            const { zone_name, maxstack } = req.body;
            if (!zone_name) return returnForBadRequest(res, 'can not find zone_name');
            const getNewId = await ultimateHelper.generateNewId({
                prefix: 'zone-',
                length: 4,
                model: ZoneMaster,
                columnName: 'zone_id'
            });
            if (getNewId) {
                const createZone = await ZoneMaster.create({
                    zone_id: getNewId,
                    zone_name: zone_name,
                    maxstack: maxstack,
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
            console.log(req);
            const ZoneMaster = require('../models/zone_master.model');
            const { zone_id } = req.body;
            if (!zone_id) return returnForBadRequest(res, 'can not find zone_id');

            const deleteZone = await ZoneMaster.update(
                {
                    flag: '0',
                    delete_at: moment().format('YYYY-MM-DD HH:mm:ss')
                },
                {
                    where: {
                        zone_id: zone_id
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
