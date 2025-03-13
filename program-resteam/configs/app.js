require('dotenv').config({ path: '../.env' });
const allowedOriginsString = process.env.ALLOWED_ORIGINS;
const allowedOrigins = allowedOriginsString
  ? JSON.parse(allowedOriginsString)
  : [];

module.exports = {
  ip: process.env.IP,
  port: process.env.PORT,
  allowed_origins: allowedOrigins,
  steam_port: process.env.STREAM_PORT,
  rabbitmq_host: process.env.RABBIT_HOST,
  rabbitmq_port: process.env.RABBIT_POST,
  rabbitmq_user: process.env.RABBIT_USER,
  rabbitmq_pass: process.env.RABBIT_PASS,
  websocket_port: process.env.WEBSOCKET_PORT,
};
