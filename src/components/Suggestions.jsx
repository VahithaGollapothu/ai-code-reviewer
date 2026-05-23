import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Zap, 
  HelpCircle, 
  ArrowRight, 
  Check, 
  Code,
  Layers
} from 'lucide-react';

export default function Suggestions({ 
  suggestions, 
  onSelectLine, 
  onApplyFix, 
  activeLine 
}) {
  const [appliedIds, setAppliedIds] = useState(new Set());

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'security':
        return (
          <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[var(--status-red-bg)] text-[var(--status-red-text)] border border-[var(--status-red-border)]">
            <ShieldAlert className="w-3 h-3 text-[var(--status-red-text)]" /> Security
          </span>
        );
      case 'bug':
        return (
          <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[var(--status-orange-bg)] text-[var(--status-orange-text)] border border-[var(--status-orange-border)]">
            <AlertTriangle className="w-3 h-3 text-[var(--status-orange-text)]" /> Bug
          </span>
        );
      case 'performance':
        return (
          <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[var(--status-orange-bg)] text-[var(--status-orange-text)] border border-[var(--status-orange-border)]">
            <Zap className="w-3 h-3 text-[var(--status-orange-text)]" /> Performance
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-brand-accentBlue/10 text-brand-accentBlue border border-brand-accentBlue/20">
            <HelpCircle className="w-3 h-3 text-brand-accentBlue" /> Style
          </span>
        );
    }
  };

  const getSeverityBorder = (severity) => {
    switch (severity) {
      case 'critical': return 'border-[var(--status-red-border)] hover:border-[var(--status-red-text)] bg-[var(--status-red-bg)]/[0.2]';
      case 'warning': return 'border-[var(--status-orange-border)] hover:border-[var(--status-orange-text)] bg-[var(--status-orange-bg)]/[0.2]';
      default: return 'border-brand-accentBlue/20 hover:border-brand-accentBlue/40 bg-brand-accentBlue/[0.02]';
    }
  };

  const handleApply = (index, suggestion) => {
    onApplyFix(suggestion);
    const updated = new Set(appliedIds);
    updated.add(index);
    setAppliedIds(updated);
  };

  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-brand-border rounded-xl bg-brand-panelLight select-none h-full">
        <Check className="w-12 h-12 text-brand-accentBlue animate-pulse mb-3" />
        <h3 className="text-sm font-semibold text-brand-textBright">All Clean! No Issues Found</h3>
        <p className="text-xs text-brand-textMuted mt-1 max-w-[280px]">
          Paste your source code and trigger the analyzer to compile diagnostics.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-full overflow-y-auto pr-1">
      <div className="flex justify-between items-center px-1 select-none">
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2">
          <Layers className="w-4 h-4 text-brand-accentBlue" />
          Review Suggestions ({suggestions.length})
        </h3>
        <span className="text-[10px] text-brand-textMuted font-mono">Click a card to navigate editor</span>
      </div>

      {suggestions.map((s, idx) => {
        const isSelected = activeLine === s.line;
        const isApplied = appliedIds.has(idx);

        return (
          <div
            key={idx}
            onClick={() => onSelectLine(s.line)}
            className={`border rounded-xl p-4 transition-all duration-300 cursor-pointer ${
              isSelected ? 'ring-1 ring-brand-accentPink/60 border-brand-accentPink/50 shadow-glow-pink' : ''
            } ${getSeverityBorder(s.severity)}`}
          >
            {/* Header */}
            <div className="flex justify-between items-start gap-2 mb-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {getCategoryBadge(s.category)}
                <span className="text-[10px] font-semibold font-mono bg-brand-panelLight border border-brand-border text-brand-textBright px-2 py-0.5 rounded">
                  Line {s.line}
                </span>
                <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                  s.severity === 'critical' 
                    ? 'text-[var(--status-red-text)] bg-[var(--status-red-bg)]' 
                    : s.severity === 'warning' 
                      ? 'text-[var(--status-orange-text)] bg-[var(--status-orange-bg)]' 
                      : 'text-brand-accentBlue bg-brand-accentBlue/10'
                }`}>
                  {s.severity}
                </span>
              </div>
            </div>

            {/* Title & Description */}
            <h4 className="text-xs font-semibold text-brand-textBright mb-1.5 leading-snug">{s.title}</h4>
            <p className="text-xs text-brand-textMuted leading-relaxed mb-4">{s.description}</p>

            {/* Code Diff Display */}
            {s.originalCode && s.optimizedCode && (
              <div className="space-y-2 mb-4 bg-brand-bg/80 border border-brand-border/60 rounded-lg p-3 font-mono text-[11px] overflow-x-auto relative group">
                <span className="absolute top-2 right-2 text-[9px] text-brand-textMuted uppercase font-bold tracking-wider">code comparison</span>
                
                {/* Original */}
                <div className="flex items-start gap-2 border-b border-brand-border/40 pb-2">
                  <span className="w-12 text-[var(--status-red-text)] font-semibold shrink-0 select-none">- Original:</span>
                  <pre className="text-[var(--status-red-text)] whitespace-pre overflow-x-auto select-all">{s.originalCode.trim()}</pre>
                </div>

                {/* Optimized */}
                <div className="flex items-start gap-2 pt-1">
                  <span className="w-12 text-[var(--status-green-text)] font-semibold shrink-0 select-none">+ Fix:</span>
                  <pre className="text-[var(--status-green-text)] whitespace-pre overflow-x-auto select-all">{s.optimizedCode.trim()}</pre>
                </div>
              </div>
            )}

            {/* Apply Action */}
            <div className="flex justify-between items-center border-t border-brand-border/40 pt-3">
              <span className="text-[10px] text-brand-textMuted italic flex items-center gap-1">
                <Code className="w-3.5 h-3.5 text-brand-accentPurple" />
                {s.fixDescription || 'Replace code line'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleApply(idx, s);
                }}
                disabled={isApplied}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  isApplied 
                    ? 'bg-[var(--status-green-bg)] text-[var(--status-green-text)] border border-[var(--status-green-border)] cursor-default' 
                    : 'bg-brand-panelLight text-brand-accentBlue border border-brand-border hover:bg-gradient-neon hover:text-white dark:hover:text-brand-bg hover:border-transparent hover:shadow-glow-blue'
                }`}
              >
                {isApplied ? (
                  <>
                    <Check className="w-3 h-3" /> Applied
                  </>
                ) : (
                  <>
                    Apply Fix <ArrowRight className="w-3 h-3" />
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
