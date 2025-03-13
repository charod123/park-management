const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const ZoneMaster = sequelize.define(
    'ZoneMaster',
    {
        zone_id: {
            type: DataTypes.STRING(50),
            allowNull: false,
            primaryKey: true
        },
        zone_name: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        create_at: {
            type: DataTypes.DATE,
            allowNull: false
        },
        update_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        delete_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        flag: {
            type: DataTypes.STRING(1),
            allowNull: false
        },
        maxstack: {
            type: DataTypes.NUMBER,
            allowNull: true
        }
    },
    {
        tableName: 'zone_master',
        timestamps: false
    }
);

module.exports = ZoneMaster;
