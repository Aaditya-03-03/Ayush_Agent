import express from 'express';
import { body, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import pythonAgent from '../services/pythonAgent.js';
import Patient from '../models/Patient.js';
import Diagnosis from '../models/Diagnosis.js';
import AuditLog from '../models/AuditLog.js';

const router = express.Router();

/**
 * Validation middleware
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation error',
            details: errors.array().map(err => ({
                field: err.path,
                message: err.msg,
            })),
        });
    }
    next();
};

/**
 * POST /api/run_pipeline
 * Execute Python agent pipeline
 */
router.post('/run_pipeline',
    authMiddleware,
    [
        body('patient_id').isInt().withMessage('Patient ID is required'),
        body('raw_text').notEmpty().withMessage('Clinical text is required'),
        body('auto_push').optional().isBoolean().withMessage('auto_push must be boolean'),
    ],
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const { patient_id, raw_text, auto_push = false } = req.body;

            // Verify patient belongs to user
            const patient = await Patient.findOne({
                where: {
                    id: patient_id,
                    userId: req.user.id,
                },
            });

            if (!patient) {
                return res.status(404).json({ error: 'Patient not found' });
            }

            console.log(`🚀 Running pipeline for patient ${patient.ayushId}`);

            // Run Python agent pipeline
            const result = await pythonAgent.runPipeline(
                raw_text,
                `Patient/${patient.ayushId}`,
                auto_push
            );

            console.log('📊 Pipeline result:', JSON.stringify(result, null, 2));

            // Extract best result
            const best = result.best || {};
            const icdCode = best.code || 'UNK';
            const confidence = result.confidence || 0.0;
            const ayushTerm = result.ayush_term || 'Unknown';

            // Save diagnosis to database
            let diagnosis;
            try {
                diagnosis = await Diagnosis.create({
                    patientId: patient.id,
                    ayushTerm,
                    icdCode,
                    confidenceScore: confidence,
                    rawText: raw_text,
                });

                console.log(`✅ Diagnosis saved with ID: ${diagnosis.id}`);
            } catch (dbError) {
                console.error('❌ Failed to save diagnosis:', dbError.message);
                // Continue even if save fails, return the pipeline result
            }

            // Create audit log
            try {
                await AuditLog.create({
                    action: 'run_pipeline',
                    details: {
                        patient_id: patient.id,
                        diagnosis_id: diagnosis?.id,
                        pipeline_state: result,
                    },
                });
            } catch (auditError) {
                console.error('⚠️ Audit log error (non-critical):', auditError.message);
            }

            // Return response matching Django format
            res.json({
                message: 'Pipeline executed successfully.',
                diagnosis_id: diagnosis?.id,
                result,
            });

        } catch (error) {
            console.error('Pipeline execution error:', error);

            // Return detailed error for debugging
            res.status(500).json({
                error: `Pipeline execution failed: ${error.message}`,
                details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
            });
        }
    }
);

export default router;
