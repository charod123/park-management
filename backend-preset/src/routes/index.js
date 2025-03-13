const router = require('express').Router();
const config = require('../configs/app');

router.use(`/api/v${config.apiVersion}/main/`, require('./main/index'));
module.exports = router;
