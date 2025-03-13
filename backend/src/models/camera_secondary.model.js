const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');
const CameraMain = require('./camera_main.model');
const CameraConfig = require('./camera_config.model');
const CameraSecondary = sequelize.define(
    'CameraSecondary',
    {
        camera_sec_id: {
            type: DataTypes.STRING(50),
            primaryKey: true,
            allowNull: false
        },
        camera_sec_rtsp: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        camera_sec_image: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        camera_sec_name: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        camera_sec_hoststeam: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        camera_sec_framerate: {
            type: DataTypes.STRING(3),
            allowNull: true
        },
        camera_sec_bitrate: {
            type: DataTypes.STRING(10),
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
        camera_main_id: {
            type: DataTypes.STRING(20),
            allowNull: false
        },
        camera_type: {
            type: DataTypes.STRING(20),
            allowNull: true
        }
    },
    {
        tableName: 'camera_secondary',
        timestamps: false
    }
);

CameraSecondary.belongsTo(CameraMain, {
    foreignKey: 'camera_main_id',
    targetKey: 'camera_main_id'
});



CameraSecondary.belongsTo(CameraConfig, {
    foreignKey: 'camera_sec_id',
    targetKey: 'camera_sec_id'
});

module.exports = CameraSecondary;
