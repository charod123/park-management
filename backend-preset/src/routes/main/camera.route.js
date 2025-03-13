const router = require('express').Router();
const cameraController = require('../../controllers/camera.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');
function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-data', access_token_verify, cameraController.getAll);
router.post('/get-image-only', access_token_verify, cameraController.getImageOnly);
router.post('/add-data', access_token_verify, cameraController.addData);
router.put('/edit-data', access_token_verify, cameraController.editData);
router.patch('/match-zone-polygon', access_token_verify, cameraController.matchZonePolygon);
router.post('/update-image', access_token_verify, cameraController.updateImage);
router.delete('/delete-data', chackMethods, access_token_verify, cameraController.deleteData);
router.post('/check-update-image', access_token_verify, cameraController.checkUpdateImage);

module.exports = router;
