import React, { useState } from 'react';
import { Cpu, Mail, Lock, User, ArrowRight, ShieldCheck, Terminal } from 'lucide-react';
import GlowCard from '../components/GlowCard';

export default function Auth({ onLoginSuccess, onSkip }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Senior Developer');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate API authorization response
    onLoginSuccess({
      email,
      name: isLogin ? (email.split('@')[0]) : name,
      role
    });
  };

  return (
    <div className="min-h-screen bg-brand-bg relative overflow-hidden flex flex-col items-center justify-center p-6 selection:bg-brand-accentBlue/30 select-none">
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />
      
      {/* Glow blobs */}
      <div className="absolute top-[25%] left-[25%] w-[40%] h-[40%] rounded-full bg-brand-accentPurple/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[25%] right-[25%] w-[40%] h-[40%] rounded-full bg-brand-accentBlue/10 blur-[100px] pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-md relative z-10">
        
        {/* Logo */}
        <div className="flex flex-col items-center justify-center gap-2 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-neon flex items-center justify-center shadow-glow-blue">
            <Cpu className="w-7 h-7 text-brand-bg animate-pulse" />
          </div>
          <h1 className="font-black text-lg tracking-wider text-brand-textBright bg-clip-text text-transparent bg-gradient-neon">
            NEOCORE
          </h1>
          <p className="text-[10px] text-brand-accentBlue font-mono uppercase tracking-widest font-bold">
            Secure Cryptographic Login
          </p>
        </div>

        <GlowCard glowColor={isLogin ? 'blue' : 'purple'} hoverGlow={false} className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-sm font-black text-brand-textBright uppercase tracking-widest border-b border-brand-border/60 pb-3 mb-2">
              {isLogin ? 'USER_SIGN_IN' : 'CREATE_DEVELOPER_CREDENTIALS'}
            </h3>

            {/* Name (Signup only) */}
            {!isLogin && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-[9px] uppercase font-bold text-brand-textBright font-mono">Developer Handle Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-brand-textMuted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl pl-9 pr-4 py-2 text-xs text-brand-textBright placeholder:text-brand-textMuted focus:border-brand-accentPurple outline-none transition-colors"
                    required
                  />
                </div>
              </div>
            )}

            {/* Role Select (Signup only) */}
            {!isLogin && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-[9px] uppercase font-bold text-brand-textBright font-mono">Developer Grade Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border text-brand-textBright text-xs rounded-xl px-3 py-2 outline-none focus:border-brand-accentPurple transition-colors font-semibold"
                >
                  <option value="Senior Developer">Senior Software Architect</option>
                  <option value="Fullstack Engineer">Fullstack Software Engineer</option>
                  <option value="QA Lead">QA Engineer / AST Reviewer</option>
                  <option value="Student">Computer Science Researcher</option>
                </select>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase font-bold text-brand-textBright font-mono">Secure Access Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-brand-textMuted absolute left-3 top-2.5" />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border rounded-xl pl-9 pr-4 py-2 text-xs text-brand-textBright placeholder:text-brand-textMuted focus:border-brand-accentBlue outline-none transition-colors"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase font-bold text-brand-textBright font-mono">Cipher Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-textMuted absolute left-3 top-2.5" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border rounded-xl pl-9 pr-4 py-2 text-xs text-brand-textBright placeholder:text-brand-textMuted focus:border-brand-accentBlue outline-none transition-colors"
                  required
                />
              </div>
            </div>

            {/* Actions */}
            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-neon text-brand-bg font-extrabold text-xs tracking-wider uppercase rounded-xl hover:shadow-glow-blue flex items-center justify-center gap-2 transition-all mt-4"
            >
              {isLogin ? 'EXECUTE LOGIN_HANDSHAKE' : 'COMPILE REGISTER_SEQUENCE'}
              <ArrowRight className="w-4 h-4 text-brand-bg" />
            </button>

            {/* Toggles */}
            <div className="flex flex-col items-center gap-2 pt-2 border-t border-brand-border/40 mt-4 text-[10px] text-brand-textMuted font-semibold">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="hover:text-brand-accentBlue transition-colors"
              >
                {isLogin ? "Don't have credentials? Compile registry" : "Already registered? Run login"}
              </button>

              <button
                type="button"
                onClick={onSkip}
                className="text-brand-accentBlue hover:text-brand-textBright hover:underline transition-all mt-1"
              >
                Bypass Gate // Skip to Workspace (Guest Dev)
              </button>
            </div>
          </form>
        </GlowCard>
      </div>

      {/* Info Tag */}
      <div className="mt-8 flex items-center gap-2 text-[9px] text-brand-textMuted font-mono uppercase tracking-widest">
        <ShieldCheck className="w-3.5 h-3.5 text-brand-accentBlue" />
        <span>End-to-End local cookie caching active</span>
      </div>
    </div>
  );
}
