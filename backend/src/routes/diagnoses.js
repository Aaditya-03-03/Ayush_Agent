import express from 'express';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import Diagnosis from '../models/Diagnosis.js';
import Patient from '../models/Patient.js';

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
 * GET /api/diagnoses
 * List all diagnoses for current user's patients
 */
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const diagnoses = await Diagnosis.findAll({
            include: [{
                model: Patient,
                as: 'patient',
                where: { userId: req.user.id },
                attributes: ['id', 'name', 'ayushId'],
            }],
            order: [['createdAt', 'DESC']],
        });

        // Flatten the response to match Django format
        const formattedDiagnoses = diagnoses.map(d => ({
            id: d.id,
            patient: d.patient.id,
            ayushTerm: d.ayushTerm,
            icdCode: d.icdCode,
            confidenceScore: d.confidenceScore,
            rawText: d.rawText,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
        }));

        res.json(formattedDiagnoses);
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/diagnoses/:id
 * Get diagnosis by ID
 */
router.get('/:id',
    authMiddleware,
    param('id').isInt().withMessage('Invalid diagnosis ID'),
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const diagnosis = await Diagnosis.findOne({
                where: { id: req.params.id },
                include: [{
                    model: Patient,
                    as: 'patient',
                    where: { userId: req.user.id },
                }],
            });

            if (!diagnosis) {
                return res.status(404).json({ error: 'Diagnosis not found' });
            }

            res.json({
                id: diagnosis.id,
                patient: diagnosis.patient.id,
                ayushTerm: diagnosis.ayushTerm,
                icdCode: diagnosis.icdCode,
                confidenceScore: diagnosis.confidenceScore,
                rawText: diagnosis.rawText,
                createdAt: diagnosis.createdAt,
                updatedAt: diagnosis.updatedAt,
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * POST /api/diagnoses
 * Create diagnosis
 */
router.post('/',
    authMiddleware,
    [
        body('patient').isInt().withMessage('Patient ID is required'),
        body('ayushTerm').notEmpty().withMessage('AYUSH term is required'),
        body('icdCode').notEmpty().withMessage('ICD code is required'),
        body('confidenceScore')
            .isFloat({ min: 0.0, max: 1.0 }).withMessage('Confidence score must be between 0.0 and 1.0'),
        body('rawText').notEmpty().withMessage('Raw text is required'),
    ],
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const { patient: patientId, ayushTerm, icdCode, confidenceScore, rawText } = req.body;

            // Verify patient belongs to user
            const patient = await Patient.findOne({
                where: {
                    id: patientId,
                    userId: req.user.id,
                },
            });

            if (!patient) {
                return res.status(404).json({ error: 'Patient not found' });
            }

            const diagnosis = await Diagnosis.create({
                patientId,
                ayushTerm,
                icdCode,
                confidenceScore: parseFloat(confidenceScore),
                rawText,
            });

            res.status(201).json({
                id: diagnosis.id,
                patient: diagnosis.patientId,
                ayushTerm: diagnosis.ayushTerm,
                icdCode: diagnosis.icdCode,
                confidenceScore: diagnosis.confidenceScore,
                rawText: diagnosis.rawText,
                createdAt: diagnosis.createdAt,
                updatedAt: diagnosis.updatedAt,
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * PATCH /api/diagnoses/:id
 * Partial update diagnosis (for manual review)
 */
router.patch('/:id',
    authMiddleware,
    [
        param('id').isInt().withMessage('Invalid diagnosis ID'),
        body('ayushTerm').optional().notEmpty().withMessage('AYUSH term cannot be empty'),
        body('icdCode').optional().notEmpty().withMessage('ICD code cannot be empty'),
        body('confidenceScore')
            .optional()
            .isFloat({ min: 0.0, max: 1.0 }).withMessage('Confidence score must be between 0.0 and 1.0'),
    ],
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const diagnosis = await Diagnosis.findOne({
                where: { id: req.params.id },
                include: [{
                    model: Patient,
                    as: 'patient',
                    where: { userId: req.user.id },
                }],
            });

            if (!diagnosis) {
                return res.status(404).json({ error: 'Diagnosis not found' });
            }

            const { ayushTerm, icdCode, confidenceScore } = req.body;

            await diagnosis.update({
                ...(ayushTerm && { ayushTerm }),
                ...(icdCode && { icdCode }),
                ...(confidenceScore !== undefined && { confidenceScore: parseFloat(confidenceScore) }),
            });

            res.json({
                id: diagnosis.id,
                patient: diagnosis.patientId,
                ayushTerm: diagnosis.ayushTerm,
                icdCode: diagnosis.icdCode,
                confidenceScore: diagnosis.confidenceScore,
                rawText: diagnosis.rawText,
                createdAt: diagnosis.createdAt,
                updatedAt: diagnosis.updatedAt,
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * DELETE /api/diagnoses/:id
 * Delete diagnosis
 */
router.delete('/:id',
    authMiddleware,
    param('id').isInt().withMessage('Invalid diagnosis ID'),
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const diagnosis = await Diagnosis.findOne({
                where: { id: req.params.id },
                include: [{
                    model: Patient,
                    as: 'patient',
                    where: { userId: req.user.id },
                }],
            });

            if (!diagnosis) {
                return res.status(404).json({ error: 'Diagnosis not found' });
            }

            await diagnosis.destroy();

            res.json({ message: 'Diagnosis deleted successfully' });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
