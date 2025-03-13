// main.js

require('dotenv').config();

const express = require('express');
const http = require('http');
const app = express();
const config = require('./src/configs/app');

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

// Start Server
server.listen(process.env.PORT || 3004, () => {
    const host = server.address().address;
    const port = server.address().port;
    console.log(`Server is running at http://${host}:${port}`);
});
