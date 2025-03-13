const router = require('express').Router();
const apiPresetController = require('../../controllers/api_preset.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');
router.get('/get-list-ptz', access_token_verify, apiPresetController.listPreset);

module.exports = router;
