const router = require('express').Router();

router.use('/zone', require('./zone.route'));
router.use('/camera', require('./camera.route'));
router.use('/site', require('./site.route'));
router.use('/public', require('./public.route'));
router.use('/api-preset', require('./api_preset.route'));

module.exports = router;
