const router = require('express').Router();
const cameraController = require('../../controllers/camera.controller');
function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-data', cameraController.getAll);
router.post('/add-data', cameraController.addData);
router.put('/edit-data', cameraController.editData);
router.patch('/match-zone-polygon', cameraController.matchZonePolygon);
router.post('/update-image', cameraController.updateImage);
router.delete('/delete-data', chackMethods, cameraController.deleteData);

module.exports = router;
