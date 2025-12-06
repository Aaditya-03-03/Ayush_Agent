import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/me
 * Get current user info
 */
router.get('/me', authMiddleware, async (req, res) => {
    res.json({
        id: req.user.id,
        email: req.user.email,
        username: req.user.username,
    });
});

export default router;
