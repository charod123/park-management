const router = require('express').Router();
const zoneController = require('../../controllers/zone.controller');
function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-data', zoneController.getAll);
router.post('/add-data', zoneController.addData);
router.put('/edit-data', zoneController.editData);
router.delete('/delete-data', chackMethods, zoneController.deleteData);

module.exports = router;
