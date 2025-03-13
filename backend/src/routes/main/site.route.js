const router = require('express').Router();
const siteController = require('../../controllers/site.controller');

function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-data', siteController.getAll);
router.post('/add-data', siteController.addData);
router.put('/edit-data', siteController.editData);
router.delete('/delete-data', chackMethods, siteController.deleteData);

module.exports = router;
