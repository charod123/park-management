const router = require('express').Router();
const jwt = require('jsonwebtoken');
const {
    returnForCreateSuccess,
    returnForBadRequest
} = require('../../helpers/defaultReturnStatus.helper');

async function login(req, res, next) {
    const { user_login, user_password } = req.body;

    if (!user_login || !user_password) {
        return res
            .status(400)
            .json({ status: 'fail', message: 'Missing username or password' });
    }

    try {
        if (user_login == process.env.USER_NAME && user_password == process.env.PASSWORD) {
            const gen_token = {
                user_login
            };

            const token = jwt.sign({ gen_token }, process.env.SECRET_KEY, {
                expiresIn: '1h',
                algorithm: 'HS256'
            });
            return returnForCreateSuccess(
                res,
                { token: token },
                'OK: The request was successful.'
            );
        } else {
            return returnForBadRequest(res);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: 'error',
            code: '50000',
            message: 'Internal Server Error'
        });
    }
}
router.use('/zone', require('./zone.route'));
router.use('/camera', require('./camera.route'));
router.use('/site', require('./site.route'));
router.use('/public', require('./public.route'));
router.use('/preset', require('./preset.route'));
router.use('/api-preset', require('./api_preset.route'));
router.use('/manage-secret', require('./secret_key.route'));
router.post('/login', login);

module.exports = router;
