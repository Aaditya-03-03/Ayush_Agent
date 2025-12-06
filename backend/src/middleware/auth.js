import { verifyIdToken } from '../config/firebase.js';
import User from '../models/User.js';

/**
 * Firebase authentication middleware
 * Verifies Firebase ID token and attaches user to request
 */
export const authMiddleware = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const idToken = authHeader.split('Bearer ')[1];

        // Verify Firebase token
        const decodedToken = await verifyIdToken(idToken);

        // Find or create user in database
        let user = await User.findOne({ where: { firebaseUid: decodedToken.uid } });

        if (!user) {
            // Create user if doesn't exist (auto-registration on first login)
            user = await User.create({
                firebaseUid: decodedToken.uid,
                email: decodedToken.email || '',
                username: decodedToken.name || decodedToken.email?.split('@')[0] || '',
                displayName: decodedToken.name || '',
            });
        }

        // Attach user to request
        req.user = user;
        req.firebaseUser = decodedToken;

        next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

/**
 * Optional auth middleware - doesn't fail if no token
 */
export const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const idToken = authHeader.split('Bearer ')[1];
            const decodedToken = await verifyIdToken(idToken);

            const user = await User.findOne({ where: { firebaseUid: decodedToken.uid } });
            if (user) {
                req.user = user;
                req.firebaseUser = decodedToken;
            }
        }

        next();
    } catch (error) {
        // Silently fail for optional auth
        next();
    }
};

export default authMiddleware;
