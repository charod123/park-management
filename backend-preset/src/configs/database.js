// config/database.js

const { Sequelize } = require('sequelize');
const config = require('./app');
  console.log(config.pgsql_db);
const sequelize = new Sequelize(config.pgsql_db, config.pgsql_user, config.pgsql_pass, {
  host: config.pgsql_host,
  port: config.pgsql_port,
  dialect: 'postgres', // ระบุว่าใช้ PostgreSQL
  logging: false, // ปิดการบันทึก
  timezone: '+07:00'
});

module.exports = sequelize;
