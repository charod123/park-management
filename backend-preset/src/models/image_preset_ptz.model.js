const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');
const CameraConfig = require('./camera_config.model');

const ImagePresetPtz = sequelize.define(
    'ImagePresetPtz',
    {
        image_id: {
            type: DataTypes.STRING(20),
            primaryKey: true,
            allowNull: false
        },
        image_data: {
            type: DataTypes.TEXT,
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
        camera_type: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        preset_name: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        hash_image_key: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    },
    {
        tableName: 'image_preset_ptz',
        timestamps: false
    }
);

ImagePresetPtz.belongsTo(CameraConfig, {
    foreignKey: 'image_id',
    targetKey: 'image_id'
});

module.exports = ImagePresetPtz;
