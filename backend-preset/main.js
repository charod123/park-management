// main.js

require('dotenv').config();

const express = require('express');
const http = require('http');
const app = express();
const config = require('./src/configs/app');
// const { updateImage } = require('./src/schedule/auto_update_image');
const SecretKeyMaster = require('./src/models/secret_key_master.model');

// Express Configs (Assuming you have an 'express.js' configuration file)
const server = http.createServer(app);
require('./src/configs/express')(app);

// Use the socket.io configuration

// ส่ง io เข้าไปใน app

// Routes (Assuming your routes are defined in 'index.js')
app.use(require('./src/routes/index'));

// Serve static files from the 'public' directory
app.use(express.static('public'));

// Error handler (Assuming you have an 'errorHandler.js' configuration file)
require('./src/configs/errorHandler')(config.isProduction, app);

async function getSecret() {
    const getSecretString = await SecretKeyMaster.findOne({
        order: [['create_at', 'DESC']]
    });
    if (getSecretString) {
        config.open_api_appkey = getSecretString.open_api_app_key;
        config.open_api_secret = getSecretString.open_api_secret;
    }
}
// ตั้ง schedule สำหรับ close connection
// setTimeout(() => {
//     const time = moment().format('HH');
//     if (time == '08') {
//     }
// }, 30 * 60 * 1000);

// Start Server
server.listen(process.env.PORT || 3004, async () => {
    const host = server.address().address;
    const port = server.address().port;
    await getSecret();
    console.log(`Server is running at http://${host}:${port}`);
});
