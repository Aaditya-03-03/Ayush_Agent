import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Patient from './Patient.js';

const Diagnosis = sequelize.define('Diagnosis', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    patientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'patient_id',
        references: {
            model: Patient,
            key: 'id',
        },
    },
    ayushTerm: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'ayush_term',
    },
    icdCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: 'icd_code',
    },
    confidenceScore: {
        type: DataTypes.FLOAT,
        allowNull: false,
        field: 'confidence_score',
        validate: {
            min: 0.0,
            max: 1.0,
        },
    },
    rawText: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'raw_text',
    },
}, {
    tableName: 'diagnoses',
    timestamps: true,
    underscored: true,
});

// Define associations
Patient.hasMany(Diagnosis, { foreignKey: 'patientId', as: 'diagnoses' });
Diagnosis.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

export default Diagnosis;
