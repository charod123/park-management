const router = require('express').Router();
const publicController = require('../../controllers/public.controller');

router.get('/get-data', publicController.getAll);

module.exports = router;
