const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');
const SecretKeyMaster = sequelize.define(
    'SecretKeyMaster',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false
        },
        open_api_secret: {
            type: DataTypes.STRING(255),
            allowNull: false
        },

        open_api_app_key: {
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
        }
    },

    {
        tableName: 'secret_key_master',
        timestamps: false
    }
);

module.exports = SecretKeyMaster;
