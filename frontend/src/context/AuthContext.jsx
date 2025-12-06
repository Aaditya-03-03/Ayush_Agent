import { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Listen for Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        setFirebaseUser(firebaseUser);
        setIsAuthenticated(true);

        // Fetch user from backend
        try {
          const response = await authAPI.getMe();
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch user from backend:', error);
          setUser({
            email: firebaseUser.email,
            username: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          });
        }
      } else {
        // User is signed out
        setFirebaseUser(null);
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  const extractErrorMessage = (error) => {
    // Firebase error codes
    if (error.code) {
      switch (error.code) {
        case 'auth/email-already-in-use':
          return 'Email already exists';
        case 'auth/invalid-email':
          return 'Invalid email address';
        case 'auth/weak-password':
          return 'Password is too weak (minimum 6 characters)';
        case 'auth/user-not-found':
          return 'User not found';
        case 'auth/wrong-password':
          return 'Incorrect password';
        case 'auth/too-many-requests':
          return 'Too many failed attempts. Please try again later';
        case 'auth/network-request-failed':
          return 'Network error. Please check your connection';
        default:
          return error.message || 'Authentication error';
      }
    }

    // Backend error
    if (error.response?.data) {
      const data = error.response.data;
      if (data.error) return data.error;
      if (data.detail) return data.detail;
      if (typeof data === 'string') return data;
    }

    return error.message || 'An unexpected error occurred';
  };

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // User is automatically set by onAuthStateChanged listener
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: extractErrorMessage(error),
      };
    }
  };

  const register = async (username, email, password) => {
    try {
      // Create user in Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Register in backend
      try {
        await authAPI.register({
          email,
          password: 'firebase-managed', // Backend doesn't need actual password
          username
        });
      } catch (backendError) {
        console.error('Backend registration error:', backendError);
        // Continue even if backend registration fails - user is created in Firebase
      }

      // User is automatically set by onAuthStateChanged listener
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: extractErrorMessage(error),
      };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      // Notify backend (optional - authMiddleware will auto-create user)
      try {
        await authAPI.googleLogin({});
      } catch (backendError) {
        console.error('Backend Google auth notification error:', backendError);
        // Continue - user is authenticated in Firebase
      }

      // User is automatically set by onAuthStateChanged listener
      return { success: true };
    } catch (error) {
      console.error('Google auth error:', error);
      return {
        success: false,
        error: extractErrorMessage(error),
      };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // User state is cleared by onAuthStateChanged listener
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        isAuthenticated,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

