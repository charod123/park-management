const router = require('express').Router();
const apiPresetController = require('../../controllers/api_preset.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');
function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-list-ptz', apiPresetController.listPreset);
router.post('/update-get-image', access_token_verify, apiPresetController.updateAndGetImage);
router.post('/control-ptz', access_token_verify, apiPresetController.controlPTZ);
router.post('/search-preset', access_token_verify, apiPresetController.searchPreset);
router.post('/manage-preset', access_token_verify, apiPresetController.managePreet);
router.post('/get-link-live-view', access_token_verify, apiPresetController.getLinkLiveView);
router.delete(
    '/delete-preset',
    chackMethods,
    access_token_verify,
    apiPresetController.deletePreet
);

module.exports = router;
