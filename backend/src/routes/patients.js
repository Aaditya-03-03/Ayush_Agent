import express from 'express';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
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
 * GET /api/patients
 * List all patients for current user
 */
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const patients = await Patient.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
        });

        res.json(patients);
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/patients
 * Create new patient
 */
router.post('/',
    authMiddleware,
    [
        body('name').notEmpty().withMessage('Name is required'),
        body('ayushId')
            .notEmpty().withMessage('AYUSH ID is required')
            .matches(/^AY\d{5}$/i).withMessage('AYUSH ID must be in format: AY followed by exactly 5 digits (e.g., AY00001)'),
        body('age')
            .isInt({ min: 0, max: 150 }).withMessage('Age must be between 0 and 150'),
    ],
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const { name, ayushId, age } = req.body;

            const patient = await Patient.create({
                userId: req.user.id,
                name,
                ayushId: ayushId.toUpperCase(),
                age: parseInt(age),
            });

            res.status(201).json(patient);
        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/patients/:id
 * Get patient by ID
 */
router.get('/:id',
    authMiddleware,
    param('id').isInt().withMessage('Invalid patient ID'),
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const patient = await Patient.findOne({
                where: {
                    id: req.params.id,
                    userId: req.user.id,
                },
            });

            if (!patient) {
                return res.status(404).json({ error: 'Patient not found' });
            }

            res.json(patient);
        } catch (error) {
            next(error);
        }
    }
);

/**
 * PUT /api/patients/:id
 * Update patient
 */
router.put('/:id',
    authMiddleware,
    [
        param('id').isInt().withMessage('Invalid patient ID'),
        body('name').optional().notEmpty().withMessage('Name cannot be empty'),
        body('ayushId')
            .optional()
            .matches(/^AY\d{5}$/i).withMessage('AYUSH ID must be in format: AY followed by exactly 5 digits'),
        body('age')
            .optional()
            .isInt({ min: 0, max: 150 }).withMessage('Age must be between 0 and 150'),
    ],
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const patient = await Patient.findOne({
                where: {
                    id: req.params.id,
                    userId: req.user.id,
                },
            });

            if (!patient) {
                return res.status(404).json({ error: 'Patient not found' });
            }

            const { name, ayushId, age } = req.body;

            await patient.update({
                ...(name && { name }),
                ...(ayushId && { ayushId: ayushId.toUpperCase() }),
                ...(age && { age: parseInt(age) }),
            });

            res.json(patient);
        } catch (error) {
            next(error);
        }
    }
);

/**
 * DELETE /api/patients/:id
 * Delete patient
 */
router.delete('/:id',
    authMiddleware,
    param('id').isInt().withMessage('Invalid patient ID'),
    handleValidationErrors,
    async (req, res, next) => {
        try {
            const patient = await Patient.findOne({
                where: {
                    id: req.params.id,
                    userId: req.user.id,
                },
            });

            if (!patient) {
                return res.status(404).json({ error: 'Patient not found' });
            }

            await patient.destroy();

            res.json({ message: 'Patient deleted successfully' });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
