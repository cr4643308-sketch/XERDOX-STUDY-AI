import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { motion } from 'motion/react';
import { Sparkles, Mail, Lock, User as UserIcon, LogIn, UserPlus } from 'lucide-react';

export const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const defaultAvatar = 'https://www.transparenttextures.com/patterns/white-diamond.png'; // Placeholder for white avatar

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create initial profile
        await setDoc(doc(db, 'profiles', user.uid), {
          username: username || email.split('@')[0],
          tier: 'free',
          avatar_url: defaultAvatar,
          current_theme: 'purple',
          email: user.email
        });
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message.toUpperCase());
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if profile exists, if not create it
      // Note: We'll handle this in a more robust way in a real app, 
      // but for now, we'll just try to set it if it's a new user.
      await setDoc(doc(db, 'profiles', user.uid), {
        username: user.displayName || user.email?.split('@')[0] || 'USER',
        tier: 'free',
        avatar_url: user.photoURL || defaultAvatar,
        current_theme: 'purple',
        email: user.email
      }, { merge: true });
    } catch (err: any) {
      console.error("Google login error:", err);
      setError(err.message.toUpperCase());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f] relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-64 h-64 bg-purple-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="stars-animation opacity-10"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border-2 border-white/10 p-8 rounded-3xl shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg border border-white/20 mb-4">
            <Sparkles className="text-white w-10 h-10" />
          </div>
          <h1 className="font-minecraft text-2xl tracking-tighter text-white drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">
            XERDOX AI
          </h1>
          <p className="font-minecraft text-[10px] text-white/40 mt-2 uppercase tracking-widest">
            {isLogin ? 'ACCESS GRANTED TO KNOWLEDGE' : 'INITIALIZING NEW LEARNING CORE'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                type="text"
                placeholder="USERNAME"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white/5 border-2 border-white/10 p-4 pl-12 rounded-xl text-white font-minecraft text-[10px] focus:border-purple-500/50 outline-none transition-all"
                required={!isLogin}
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="email"
              placeholder="EMAIL ADDRESS"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border-2 border-white/10 p-4 pl-12 rounded-xl text-white font-minecraft text-[10px] focus:border-purple-500/50 outline-none transition-all"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="password"
              placeholder="PASSWORD"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border-2 border-white/10 p-4 pl-12 rounded-xl text-white font-minecraft text-[10px] focus:border-purple-500/50 outline-none transition-all"
              required
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-3 rounded-lg text-red-400 font-minecraft text-[8px] text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-xl text-white font-minecraft text-[10px] shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLogin ? <LogIn size={16} /> : <UserPlus size={16} />}
            {isLogin ? 'LOGIN' : 'SIGN UP'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-4">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
            <span className="relative px-4 bg-slate-900 text-white/20 font-minecraft text-[8px]">OR</span>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white/5 border-2 border-white/10 p-4 rounded-xl text-white font-minecraft text-[10px] hover:bg-white/10 transition-all flex items-center justify-center gap-2"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
            CONTINUE WITH GOOGLE
          </button>

          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-white/40 hover:text-white font-minecraft text-[8px] text-center transition-all"
          >
            {isLogin ? "DON'T HAVE AN ACCOUNT? SIGN UP" : "ALREADY HAVE AN ACCOUNT? LOGIN"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
