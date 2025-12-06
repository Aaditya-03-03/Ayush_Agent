import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Firebase Admin SDK
const initializeFirebase = () => {
    try {
        const privateKey = process.env.FIREBASE_PRIVATE_KEY
            ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
            : undefined;

        if (!privateKey || !process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL) {
            throw new Error('Firebase credentials are not properly configured in environment variables');
        }

        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                privateKey: privateKey,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            }),
        });

        console.log('✅ Firebase Admin initialized successfully');
    } catch (error) {
        console.error('❌ Firebase initialization error:', error.message);
        throw error;
    }
};

// Verify Firebase ID token
export const verifyIdToken = async (idToken) => {
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        console.error('Firebase token verification error:', error.message);
        throw new Error('Invalid or expired token');
    }
};

// Get user by Firebase UID
export const getUserByUid = async (uid) => {
    try {
        const user = await admin.auth().getUser(uid);
        return user;
    } catch (error) {
        console.error('Get user error:', error.message);
        return null;
    }
};

// Create Firebase user (for email/password registration)
export const createFirebaseUser = async (email, password, displayName) => {
    try {
        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName,
            emailVerified: false,
        });
        return userRecord;
    } catch (error) {
        console.error('Create Firebase user error:', error.message);
        throw error;
    }
};

export { admin };
export default initializeFirebase;
