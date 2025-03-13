const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const SiteMaster = sequelize.define(
    'SiteMaster',
    {
        site_id: {
            type: DataTypes.STRING(20),
            allowNull: false,
            primaryKey: true
        },
        site_name: {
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
        }
    },
    {
        tableName: 'site_master',
        timestamps: false
    }
);


module.exports = SiteMaster;
