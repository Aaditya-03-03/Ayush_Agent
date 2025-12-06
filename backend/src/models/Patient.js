import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Patient = sequelize.define('Patient', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: {
            model: User,
            key: 'id',
        },
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    ayushId: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        field: 'ayush_id',
        validate: {
            is: /^AY\d{5}$/i, // Format: AY followed by 5 digits
        },
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0,
            max: 150,
        },
    },
}, {
    tableName: 'patients',
    timestamps: true,
    underscored: true,
});

// Define associations
User.hasMany(Patient, { foreignKey: 'userId', as: 'patients' });
Patient.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export default Patient;
