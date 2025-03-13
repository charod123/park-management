// database.js
const { Sequelize } = require("sequelize");

// ให้ module รับ config ผ่าน parameter
module.exports = () => {
  const sequelize = new Sequelize(
    'test',
    'postgress',
    'charod',
    {
      host: 'localhost',
      port: 5432,
      dialect: "postgres",
      logging: false,
      timezone: "+07:00",
    }
  );

  return sequelize;
};
