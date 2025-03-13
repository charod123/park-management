require('dotenv').config();
const allowedOriginsString = process.env.ALLOWED_ORIGINS;
const allowedOrigins = allowedOriginsString ? JSON.parse(allowedOriginsString) : [];

module.exports = {
    ip: process.env.IP,
    port: process.env.PORT,
    allowed_origins: allowedOrigins,

    domain_api: process.env.DOMAIN_API,

    apiVersion: process.env.API_VERSION || 1,
    isProduction: process.env.NODE_ENV === 'production',

    pgsql_host: process.env.PGSQL_HOST,
    pgsql_port: process.env.PGSQL_PORT,
    pgsql_user: process.env.PGSQL_USER,
    pgsql_pass: process.env.PGSQL_PASS,
    pgsql_db: process.env.PGSQL_DB,
    open_api_appkey: '',
    open_api_secret: '',
    api_host: process.env.API_HOST,
    api_host_ex: process.env.API_HOST_EX
};
