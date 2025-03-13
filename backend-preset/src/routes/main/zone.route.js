const router = require('express').Router();
const zoneController = require('../../controllers/zone.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');
function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-data', access_token_verify, zoneController.getAll);
router.post('/add-data', access_token_verify, zoneController.addData);
router.put('/edit-data', access_token_verify, zoneController.editData);
router.delete('/delete-data', chackMethods, access_token_verify, zoneController.deleteData);

module.exports = router;
