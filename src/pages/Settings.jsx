import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Key, AlertCircle, Shield, Check, Cpu } from 'lucide-react';
import GlowCard from '../components/GlowCard';

export default function Settings() {
  const [provider, setProvider] = useState('mock'); // 'mock' | 'openai' | 'gemini' | 'groq'
  const [scanDepth, setScanDepth] = useState('standard'); // 'fast' | 'standard' | 'deep'
  const [isSaved, setIsSaved] = useState(false);

  // Load provider and scan depth from local storage (API keys are taken from .env at build time)
  useEffect(() => {
    const savedProvider = localStorage.getItem('ai_reviewer_provider') || 'mock';
    const savedDepth = localStorage.getItem('ai_reviewer_scan_depth') || 'standard';
    setProvider(savedProvider);
    setScanDepth(savedDepth);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('ai_reviewer_provider', provider);
    localStorage.setItem('ai_reviewer_scan_depth', scanDepth);

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-h-screen overflow-y-auto pb-12 pr-1">
      {/* Header */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-extrabold text-brand-textBright uppercase tracking-wide flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-brand-accentBlue" />
            System Settings
          </h2>
          <p className="text-xs text-brand-textMuted mt-0.5">
            Configure backend analysis pipelines and API configurations.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* API Configurations */}
        <GlowCard glowColor="purple" hoverGlow={false} className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 select-none">
            <Key className="w-4 h-4 text-brand-accentPurple" />
            AI Core Engine API Key Settings
          </h3>

          <p className="text-xs text-brand-textMuted leading-relaxed select-none">
            By default, NeoCore uses an **offline semantic analyzer** to run locally. To use fully generative real-time AI reviews, configure your provider keys below. Keys are stored locally in your browser's memory and are never transmitted elsewhere.
          </p>

          {/* Provider Select */}
          <div className="space-y-1.5 select-none">
            <label className="text-[10px] uppercase font-bold text-brand-textBright">Active Core Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border text-brand-textBright text-xs rounded-xl px-3 py-2 outline-none focus:border-brand-accentBlue transition-colors font-semibold"
            >
              <option value="mock">Offline Smart Engine (Local Review Demo)</option>
              <option value="groq">Groq Llama 3.1 8B (Online Cloud)</option>
              <option value="openai">OpenAI GPT-4o-Mini (Online Cloud)</option>
              <option value="gemini">Google Gemini 2.0 Flash (Online Cloud)</option>
            </select>
          </div>

          {/* API key inputs have been removed; keys are now supplied via environment variables at build time. */}
        </GlowCard>

        {/* Scan Depth Tuning */}
        <GlowCard glowColor="blue" hoverGlow={false} className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 select-none">
            <Shield className="w-4 h-4 text-brand-accentBlue" />
            Scanner Calibration Depth
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 select-none">
            {[
              { id: 'fast', title: 'Permissive (Fast)', desc: 'Scans major patterns. Bypasses deep variables and AST nesting maps.' },
              { id: 'standard', title: 'Balanced (Standard)', desc: 'Full semantic checking. Analyzes loops, memory links, and complexity.' },
              { id: 'deep', title: 'Pedantic (Deep)', desc: 'Strict mode. High heuristics filters. Full call stacks construction.' }
            ].map((option) => (
              <div 
                key={option.id}
                onClick={() => setScanDepth(option.id)}
                className={`p-3 border rounded-xl cursor-pointer transition-colors ${
                  scanDepth === option.id 
                    ? 'border-brand-accentBlue bg-brand-accentBlue/5' 
                    : 'border-brand-border bg-brand-panel hover:border-brand-border/80'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-brand-textBright">{option.title}</span>
                  {scanDepth === option.id && <div className="w-2 h-2 rounded-full bg-brand-accentBlue" />}
                </div>
                <p className="text-[10px] text-brand-textMuted leading-relaxed">{option.desc}</p>
              </div>
            ))}
          </div>
        </GlowCard>

        {/* Form Actions */}
        <div className="flex items-center justify-between border-t border-brand-border/40 pt-4 select-none">
          <div className="flex items-center gap-2 text-xs text-brand-textMuted">
            <AlertCircle className="w-4 h-4 text-brand-accentPurple" />
            <span>Changes apply immediately to active workspace sessions.</span>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-gradient-neon text-white dark:text-brand-bg font-extrabold text-xs tracking-wider uppercase rounded-xl hover:shadow-glow-blue flex items-center gap-2 transition-all"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4 text-white dark:text-brand-bg" />
                CONFIGURATIONS CACHED
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-white dark:text-brand-bg" />
                SAVE CORE PREFERENCES
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
