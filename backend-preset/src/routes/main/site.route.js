const router = require('express').Router();
const siteController = require('../../controllers/site.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');

function chackMethods(req, res, next) {
    if (req.method == 'DELETE') {
        req.body = req.query;
        next();
    }
}
router.get('/get-data', access_token_verify, siteController.getAll);
router.post('/add-data', access_token_verify, siteController.addData);
router.put('/edit-data', access_token_verify, siteController.editData);
router.delete('/delete-data', chackMethods, access_token_verify, siteController.deleteData);

module.exports = router;
