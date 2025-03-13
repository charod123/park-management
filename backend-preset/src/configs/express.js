const express = require('express');
const morgan = require('morgan');
const fs = require('fs');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const log4js = require('log4js');
const config = require('../configs/app');

log4js.configure({
    appenders: {
        console: { type: 'stdout' },
        fileDefault: { type: 'file', filename: 'logs/default.log' },
        fileDatabase: { type: 'file', filename: 'logs/database.log' },
        fileController: { type: 'file', filename: 'logs/controller.log' },
        fileFunction: { type: 'file', filename: 'logs/function.log' }
    },
    categories: {
        default: { appenders: ['console', 'fileDefault'], level: 'debug' },
        database: { appenders: ['console', 'fileDatabase'], level: 'debug' },
        controller: { appenders: ['console', 'fileController'], level: 'debug' },
        function: { appenders: ['console', 'fileFunction'], level: 'debug' }
    }
});

const limiter = rateLimit({
    windowMs: 1000 * 10,
    max: 100
});

module.exports = async (app) => {
    app.use((req, res, next) => {
        req.userIp = req.ip;
        next();
    });

    app.use((req, res, next) => {
        req.userPlatform = req.get('User-Agent');
        next();
    });

    app.use(helmet());

    app.use(
        cors({
            // origin: config.allowed_origins
        })
    );

    app.use(limiter);

    app.use(express.json({ limit: '50mb' }));

    // สำหรับ URL-encoded bodies
    app.use(
        express.urlencoded({
            limit: '50mb',
            extended: true
        })
    );

    app.use(
        morgan('dev', {
            skip: (req, res) => res.statusCode < 400
        })
    );

    app.use(
        morgan('common', {
            stream: fs.createWriteStream(path.join(__dirname, '../../logs/access.log'), {
                flags: 'a'
            })
        })
    );

    app.use('/static', express.static(path.join(__dirname, '/public')));

    app.use(require('./responseFormat'));
};
