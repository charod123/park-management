require('dotenv').config();
const allowedOriginsString = process.env.ALLOWED_ORIGINS;
const allowedOrigins = allowedOriginsString ? JSON.parse(allowedOriginsString) : [];

module.exports = {
    ip: process.env.IP,
    port: process.env.PORT,
    allowed_origins: allowedOrigins,

    domain_api: process.env.DOMAIN_API,
    atlas_url: `mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/?authSource=${process.env.MONGO_BASE}`,
    atlas_url_mongoose: `mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env.MONGO_DATABASE}?authSource=${process.env.MONGO_BASE}`,
    get_report_center_url: process.env.GET_REPORT_CENTER_URL,
    get_report_center_key: process.env.GET_REPORT_CENTER_KEY,

    mongo_database: process.env.MONGO_DATABASE,
    apiVersion: process.env.API_VERSION || 1,
    isProduction: process.env.NODE_ENV === 'production',
    amqp_io: process.env.AMQP_IO,
    amqp: process.env.AMQP,

    mysql_host: process.env.MYSQL_HOST,
    mysql_port: process.env.MYSQL_PORT,
    mysql_user: process.env.MYSQL_USER,
    mysql_pass: process.env.MYSQL_PASS,
    mysql_db: process.env.MYSQL_DB,

    mssql_host: process.env.MSSQL_HOST,
    mssql_port: process.env.MSSQL_PORT,
    mssql_user: process.env.MSSQL_USER,
    mssql_pass: process.env.MSSQL_PASS,
    mssql_db: process.env.MSSQL_DB,

    pgsql_host: process.env.PGSQL_HOST,
    pgsql_port: process.env.PGSQL_PORT,
    pgsql_user: process.env.PGSQL_USER,
    pgsql_pass: process.env.PGSQL_PASS,
    pgsql_db: process.env.PGSQL_DB,

    pgsql_ultimate_host: process.env.PGSQL_ULTIMATE_HOST,
    pgsql_ultimate_port: process.env.PGSQL_ULTIMATE_PORT,
    pgsql_ultimate_user: process.env.PGSQL_ULTIMATE_USER,
    pgsql_ultimate_pass: process.env.PGSQL_ULTIMATE_PASS,
    pgsql_ultimate_db: process.env.PGSQL_ULTIMATE_DB,

    pgsql_ultimate_host_special: process.env.PGSQL_ULTIMATE_HOST_SPECIAL,
    pgsql_ultimate_port_special: process.env.PGSQL_ULTIMATE_PORT_SPECIAL,
    pgsql_ultimate_user_special: process.env.PGSQL_ULTIMATE_USER_SPECIAL,
    pgsql_ultimate_pass_special: process.env.PGSQL_ULTIMATE_PASS_SPECIAL,
    pgsql_ultimate_db_special: process.env.PGSQL_ULTIMATE_DB_SPECIAL,

    pgsql_ultimate_gps_host: process.env.PGSQL_ULTIMATE_GPS_HOST,
    pgsql_ultimate_gps_port: process.env.PGSQL_ULTIMATE_GPS_PORT,
    pgsql_ultimate_gps_user: process.env.PGSQL_ULTIMATE_GPS_USER,
    pgsql_ultimate_gps_pass: process.env.PGSQL_ULTIMATE_GPS_PASS,
    pgsql_ultimate_gps_db: process.env.PGSQL_ULTIMATE_GPS_DB,

    redis_host: process.env.REDIS_HOST,
    redis_port: process.env.REDIS_PORT,
    redis_pass: process.env.REDIS_PASS,

    minio_host: process.env.MINIO_HOST,
    minio_port: process.env.MINIO_PORT,
    minio_access_key: process.env.MINIO_ACCESS_KEY,
    minio_secret_key: process.env.MINIO_SECRET_KEY,

    redis_host_ultimate: process.env.REDIS_HOST_ULTIMATE,
    redis_port_ultimate: process.env.REDIS_PORT_ULTIMATE,
    redis_pass_ultimate: process.env.REDIS_PASS_ULTIMATE,

    access_token_secret: process.env.ACCESS_TOKEN_SECRET,
    encrypt_password_secret: process.env.ENCRYPT_PASSWORD_SECRET,
    refresh_token_secret: process.env.REFRESH_TOKEN_SECRET,
    encrypt_token_secret: process.env.ENCRYPT_TOKEN_SECRET,

    access_token_exp: process.env.ACCESS_TOKEN_EXP,
    refresh_token_exp: process.env.REFRESH_TOKEN_EXP,

    salt: process.env.SALT
};
