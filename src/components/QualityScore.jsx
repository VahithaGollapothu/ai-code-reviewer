import React from 'react';
import { ShieldAlert, AlertTriangle, Info } from 'lucide-react';

export default function QualityScore({ score = 100, counts = { critical: 0, warning: 0, info: 0 } }) {
  // SVG circular properties
  const radius = 60;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Grade color configs
  const getGradeDetails = (val) => {
    if (val >= 90) return { label: 'EXCELLENT', colorClass: 'text-brand-accentBlue', glowClass: 'shadow-glow-blue', strokeColor: 'var(--brand-accent-blue)' };
    if (val >= 70) return { label: 'HEALTHY', colorClass: 'text-[var(--status-green-text)]', glowClass: 'shadow-sm', strokeColor: 'var(--status-green-text)' };
    if (val >= 50) return { label: 'WARNING', colorClass: 'text-[var(--status-orange-text)]', glowClass: 'shadow-sm', strokeColor: 'var(--status-orange-text)' };
    return { label: 'CRITICAL', colorClass: 'text-[var(--status-red-text)]', glowClass: 'shadow-sm', strokeColor: 'var(--status-red-text)' };
  };

  const { label, colorClass, glowClass, strokeColor } = getGradeDetails(score);

  return (
    <div className="flex flex-col items-center justify-center text-center p-4">
      {/* SVG Circular Ring */}
      <div className="relative w-36 h-36 flex items-center justify-center select-none">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          {/* Base track */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke="var(--brand-border)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-3xl font-extrabold tracking-tight font-mono ${colorClass} glow-text-blue`}>
            {score}%
          </span>
          <span className="text-[9px] font-bold text-brand-textMuted tracking-wider uppercase mt-0.5">
            Health Index
          </span>
        </div>
      </div>

      {/* Grade Label */}
      <div className="mt-3 select-none">
        <span className={`px-3 py-1 bg-brand-panelLight border border-brand-border rounded-full text-xs font-black tracking-widest ${colorClass}`}>
          {label}
        </span>
      </div>

      {/* Mini metrics columns */}
      <div className="grid grid-cols-3 gap-3 w-full mt-6 border-t border-brand-border/40 pt-5 select-none">
        {/* Critical */}
        <div className="flex flex-col items-center p-2 rounded-lg bg-[var(--status-red-bg)] border border-[var(--status-red-border)]">
          <div className="flex items-center gap-1.5 text-[var(--status-red-text)] font-bold mb-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="text-xs font-mono">{counts.critical}</span>
          </div>
          <span className="text-[9px] text-brand-textMuted font-bold uppercase tracking-wider">Critical</span>
        </div>

        {/* Warning */}
        <div className="flex flex-col items-center p-2 rounded-lg bg-[var(--status-orange-bg)] border border-[var(--status-orange-border)]">
          <div className="flex items-center gap-1.5 text-[var(--status-orange-text)] font-bold mb-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-xs font-mono">{counts.warning}</span>
          </div>
          <span className="text-[9px] text-brand-textMuted font-bold uppercase tracking-wider">Warning</span>
        </div>

        {/* Info */}
        <div className="flex flex-col items-center p-2 rounded-lg bg-brand-accentBlue/10 border border-brand-accentBlue/25">
          <div className="flex items-center gap-1.5 text-brand-accentBlue font-bold mb-1">
            <Info className="w-3.5 h-3.5" />
            <span className="text-xs font-mono">{counts.info}</span>
          </div>
          <span className="text-[9px] text-brand-textMuted font-bold uppercase tracking-wider">Info</span>
        </div>
      </div>
    </div>
  );
}
