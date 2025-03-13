const router = require('express').Router();
const secretKeyController = require('../../controllers/secret_key.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');

router.get('/get-data', access_token_verify, secretKeyController.getAll);
router.post('/manage-data', access_token_verify, secretKeyController.manageData);

module.exports = router;
