const router = require('express').Router();
const presetController = require('../../controllers/preset.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');
function chackMethods(req, res, next) {
    if (req.method == 'DELETE' && !Object.keys(req.body).length) {
        req.body = req.query;
        next();
    } else {
        next();
    }
}

router.get('/get-data', access_token_verify, presetController.getAll);
router.post('/add-data', access_token_verify, presetController.addData);
router.put('/edit-data', access_token_verify, presetController.editData);
router.delete('/delete-data', chackMethods, access_token_verify, presetController.deleteData);

module.exports = router;
