const router = require('express').Router();
const publicController = require('../../controllers/public.controller');
const { access_token_verify } = require('../../helpers/ultimate.helper');

router.get('/get-data', access_token_verify, publicController.getAll);

module.exports = router;
