import React, { useState } from 'react';
import { 
  signInWithPopup, 
  GoogleAuthProvider,
  signOut
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { motion } from 'motion/react';
import { LogIn, ShieldAlert, Chrome } from 'lucide-react';
import { cn } from '../lib/utils';

export function Auth() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      
      // Check if user profile exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Create user profile in Firestore if it doesn't exist
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'User',
          createdAt: new Date().toISOString()
        });
      }
    } catch (err: any) {
      console.error("Login Error:", err);
      setError(err.message || 'Failed to login with Google. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-slate-100"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <ShieldAlert className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">EcoSafe Monitor</h1>
          <p className="text-slate-500 text-sm mt-1">
            Your daily environmental safety companion.
          </p>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <p className="text-sm text-blue-700 leading-relaxed">
              Securely sign in with your Google account to start monitoring your environment and receive AI-powered safety precautions.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className={cn(
              "w-full py-4 bg-white border-2 border-slate-100 text-slate-700 font-bold rounded-2xl shadow-sm hover:bg-slate-50 hover:border-slate-200 transition-all flex items-center justify-center gap-3",
              loading && "opacity-70 cursor-not-allowed"
            )}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin" />
            ) : (
              <>
                <Chrome className="w-6 h-6 text-blue-600" />
                <span>Continue with Google</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-12 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
            Protected by Firebase Auth
          </p>
        </div>
      </motion.div>
    </div>
  );
}
