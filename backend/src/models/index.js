import User from './User.js';
import Patient from './Patient.js';
import Diagnosis from './Diagnosis.js';
import AuditLog from './AuditLog.js';

// Export all models
export { User, Patient, Diagnosis, AuditLog };

// Export models object for easy access
export default {
    User,
    Patient,
    Diagnosis,
    AuditLog,
};
