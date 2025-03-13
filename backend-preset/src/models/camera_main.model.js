const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');
const SiteMaster = require('./site_master.model');

const CameraMain = sequelize.define(
    'CameraMain',
    {
        camera_main_id: {
            type: DataTypes.STRING(50),
            allowNull: false,
            primaryKey: true
        },
        camera_main_name: {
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
        site_id: {
            type: DataTypes.STRING(20),
            allowNull: false
        }
    },
    {
        tableName: 'camera_main',
        timestamps: false
    }
);

CameraMain.belongsTo(SiteMaster, {
    foreignKey: 'site_id',
    targetKey: 'site_id'
});


module.exports = CameraMain;
