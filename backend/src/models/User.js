import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    firebaseUid: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: 'firebase_uid',
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    username: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    displayName: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'display_name',
    },
}, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
});

export default User;
