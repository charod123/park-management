const {
    returnForBadRequest,
    returnForCreateSuccess,
    returnSuccessRequest,
    returnForFailServerIsNotWhatHappened
} = require('../helpers/defaultReturnStatus.helper');
const moment = require('moment');
const SecretKeyMaster = require('../models/secret_key_master.model');
const config = require('../configs/app');
const methods = {
    async getAll(req, res) {
        try {
            const dataSecretKeyMaster = await SecretKeyMaster.findOne({
                order: [['create_at', 'DESC']]
            });
            return returnSuccessRequest(res, dataSecretKeyMaster, 'getdataSecretKeyMaster');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    },
    async manageData(req, res) {
        try {
            const { open_api_secret, open_api_app_key } = req.body;
            if (!open_api_secret || !open_api_app_key)
                return returnForBadRequest(
                    res,
                    'can not find !open_api_secret || !open_api_app_key'
                );
            const getFrist = await SecretKeyMaster.findOne();

            if (!getFrist) {
                await SecretKeyMaster.create({
                    open_api_secret,
                    open_api_app_key,
                    create_at: moment().format('YYYY-MM-DD HH:mm:ss')
                });
            } else {
                getFrist.open_api_secret = open_api_secret;
                getFrist.open_api_app_key = open_api_app_key;
                getFrist.update_at = moment().format('YYYY-MM-DD HH:mm:ss');
                await getFrist.save();
            }
            await updateSecret();
            return returnForCreateSuccess(res, 'success', 'editSecret successfully');
        } catch (error) {
            console.error(error);
            return returnForFailServerIsNotWhatHappened(res);
        }
    }
};

async function updateSecret() {
    const getSecretString = await SecretKeyMaster.findOne({
        order: [['create_at', 'DESC']]
    });
    if (getSecretString) {
        config.open_api_appkey = getSecretString.open_api_app_key;
        config.open_api_secret = getSecretString.open_api_secret;
        console.log('update secret successfully');
    } else {
        console.error('can not find secret');
    }
}
module.exports = { ...methods };
