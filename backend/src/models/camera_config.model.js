const { DataTypes } = require('sequelize');
const ZoneMaster = require('../models/zone_master.model');
const sequelize = require('../configs/database');
const CameraConfig = sequelize.define(
    'CameraConfig',
    {
        camera_config_id: {
            type: DataTypes.STRING(50),
            primaryKey: true,
            allowNull: false
        },
        camera_polygan: {
            type: DataTypes.JSON,
            allowNull: true
        },

        create_at: {
            type: DataTypes.DATE,
            allowNull: true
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
            allowNull: true
        },
        camera_sec_id: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        zone_id: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        object_config: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    },
    {
        tableName: 'camera_config',
        timestamps: false
    }
);

CameraConfig.belongsTo(ZoneMaster, {
    foreignKey: 'zone_id',
    targetKey: 'zone_id'
});

module.exports = CameraConfig;
