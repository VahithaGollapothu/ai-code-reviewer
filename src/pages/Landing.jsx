import React from 'react';
import { Cpu, Terminal, ArrowRight, Zap, Code, Shield, Brain } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Landing({ onLaunch }) {
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen bg-brand-bg relative overflow-hidden flex flex-col justify-between selection:bg-brand-accentBlue/30 select-none">
      {/* Background Matrix/Grid Overlay */}
      <div className="absolute inset-0 grid-overlay [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      {/* Glowing Neon Blobs */}
      <div className="absolute -top-20 -left-20 w-[550px] h-[550px] rounded-full mesh-glow-blue pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-[550px] h-[550px] rounded-full mesh-glow-purple pointer-events-none" />

      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-neon flex items-center justify-center shadow-glow-blue">
            <Cpu className="w-5.5 h-5.5 text-white dark:text-brand-bg animate-pulse" />
          </div>
          <div>
            <h1 className="font-black text-sm tracking-wide text-brand-textBright bg-clip-text text-transparent bg-gradient-neon">
              NEOCORE
            </h1>
            <p className="text-[9px] text-brand-accentBlue tracking-widest font-mono uppercase font-bold">
              AI Code Reviewer
            </p>
          </div>
        </div>

        <button 
          onClick={onLaunch}
          className="px-4 py-2 border border-brand-border hover:border-brand-accentBlue rounded-xl text-xs font-semibold text-brand-textBright hover:bg-brand-panelLight transition-all"
        >
          Launch Terminal
        </button>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto w-full px-6 py-12 flex-1 flex flex-col items-center justify-center text-center relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6 max-w-4xl"
        >
          {/* Badge */}
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 bg-brand-panelLight border border-brand-border rounded-full text-xs font-semibold text-brand-accentBlue select-none">
            <Zap className="w-3.5 h-3.5 text-brand-accentBlue animate-bounce" />
            Static AST Scans & Generative Code Synthesis
          </motion.div>

          {/* Heading */}
          <motion.h2 
            variants={itemVariants} 
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-brand-textBright leading-[1.1]"
          >
            Automated Code Reviewer <br />
            <span className="bg-clip-text text-transparent bg-gradient-neon">
              Powered by Elite Developer AI
            </span>
          </motion.h2>

          {/* Description */}
          <motion.p 
            variants={itemVariants} 
            className="text-sm md:text-base text-brand-textMuted max-w-2xl mx-auto leading-relaxed"
          >
            Upload files, write code, and discover performance bottlenecks, complex control flows, stack exceptions, and memory leaks before they reach production.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <button
              onClick={onLaunch}
              className="px-6 py-3.5 bg-gradient-neon text-white dark:text-brand-bg font-extrabold text-sm rounded-xl hover:shadow-glow-blue flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              LAUNCH AI WORKSPACE <ArrowRight className="w-4 h-4 text-white dark:text-brand-bg" />
            </button>
            <a
              href="#features"
              className="px-6 py-3.5 bg-brand-panelLight border border-brand-border rounded-xl text-brand-textBright hover:text-brand-accentBlue text-sm font-semibold hover:bg-brand-panel transition-all"
            >
              Explore Features
            </a>
          </motion.div>
        </motion.div>

        {/* Feature Grid */}
        <section id="features" className="w-full mt-24 pt-12 border-t border-brand-border/40">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            
            {/* Feature 1 */}
            <div className="glass-panel border border-brand-border/60 rounded-xl p-5 hover:border-brand-accentBlue/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-brand-accentBlue/10 flex items-center justify-center mb-4">
                <Code className="w-5.5 h-5.5 text-brand-accentBlue" />
              </div>
              <h3 className="text-sm font-bold text-brand-textBright mb-2 uppercase tracking-wide">Multi-Language Code Review</h3>
              <p className="text-xs text-brand-textMuted leading-relaxed">
                Full syntax analyses for Python, Java, JS, TS, C++, C, Go, and PHP. Supports split-screen visual diff application.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel border border-brand-border/60 rounded-xl p-5 hover:border-[var(--status-orange-text)]/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[var(--status-orange-bg)] border border-[var(--status-orange-border)]/30 flex items-center justify-center mb-4">
                <Shield className="w-5.5 h-5.5 text-[var(--status-orange-text)]" />
              </div>
              <h3 className="text-sm font-bold text-brand-textBright mb-2 uppercase tracking-wide">AI Bug Prediction</h3>
              <p className="text-xs text-brand-textMuted leading-relaxed">
                Scan for stack risks, memory leaks, unhandled exceptions, and infinite loops before compilation.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel border border-brand-border/60 rounded-xl p-5 hover:border-brand-accentPurple/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-brand-accentPurple/10 flex items-center justify-center mb-4">
                <Brain className="w-5.5 h-5.5 text-brand-accentPurple" />
              </div>
              <h3 className="text-sm font-bold text-brand-textBright mb-2 uppercase tracking-wide">"Explain This Code" Workspace</h3>
              <p className="text-xs text-brand-textMuted leading-relaxed">
                Staged execution visualization, complexity analysis, and "Explain Like I'm 5" translation modes.
              </p>
            </div>

          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full px-6 py-6 border-t border-brand-border/30 text-center relative z-10 select-none">
        <p className="text-[10px] text-brand-textMuted font-mono uppercase tracking-widest">
          © {new Date().getFullYear()} NeoCore Labs. ALL RIGHTS RESERVED. SECURE LOCAL SCANNING.
        </p>
      </footer>
    </div>
  );
}
