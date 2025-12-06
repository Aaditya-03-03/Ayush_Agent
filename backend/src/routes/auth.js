import express from 'express';
import { createFirebaseUser } from '../config/firebase.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/auth/register
 * Register new user with email/password
 */
router.post('/register', async (req, res, next) => {
    try {
        const { email, password, username } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Create user in Firebase
        const firebaseUser = await createFirebaseUser(email, password, username || email.split('@')[0]);

        // Create user in database
        const user = await User.create({
            firebaseUid: firebaseUser.uid,
            email: firebaseUser.email,
            username: username || firebaseUser.email.split('@')[0],
            displayName: username || '',
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
            },
        });
    } catch (error) {
        console.error('Registration error:', error);

        // Handle Firebase-specific errors
        if (error.code === 'auth/email-already-exists') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        if (error.code === 'auth/invalid-email') {
            return res.status(400).json({ error: 'Invalid email format' });
        }
        if (error.code === 'auth/weak-password') {
            return res.status(400).json({ error: 'Password is too weak' });
        }

        next(error);
    }
});

/**
 * POST /api/auth/login
 * Note: Actual login happens in frontend with Firebase SDK
 * This endpoint is kept for API compatibility but may not be needed
 */
router.post('/login', async (req, res) => {
    res.status(200).json({
        message: 'Login is handled by Firebase client SDK',
        info: 'Please use Firebase signInWithEmailAndPassword() in frontend',
    });
});

/**
 * POST /api/auth/google
 * Google OAuth login
 * Note: Actual OAuth happens in frontend with Firebase SDK
 * This endpoint handles backend user creation/retrieval
 */
router.post('/google', authMiddleware, async (req, res, next) => {
    try {
        // User is already created/found by authMiddleware
        res.status(200).json({
            message: 'Google authentication successful',
            user: {
                id: req.user.id,
                email: req.user.email,
                username: req.user.username,
            },
        });
    } catch (error) {
        next(error);
    }
});

export default router;
