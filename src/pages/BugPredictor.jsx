import React from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Gauge, 
  CheckCircle,
  HelpCircle,
  Zap,
  RefreshCw,
  ZapOff
} from 'lucide-react';
import GlowCard from '../components/GlowCard';

export default function BugPredictor({ history = [] }) {
  // Get latest analysis or fall back to mock
  const latestRun = history.length > 0 ? history[0] : null;

  // Calculate mock or real metrics
  const suggestions = latestRun ? latestRun.suggestions : [];
  const score = latestRun ? latestRun.score : 80;
  const metrics = latestRun ? latestRun.metrics : {
    cyclomaticComplexity: 12,
    maintainabilityIndex: 68,
    cognitiveComplexity: 8,
    estimatedBugs: 1.2
  };
  const counts = latestRun ? latestRun.counts : { critical: 2, warning: 1, info: 1 };
  const language = latestRun ? latestRun.language : 'javascript';

  // Specific risk breakdowns based on code or templates
  const riskBreakdowns = [
    { 
      name: 'Memory Leaks Risk', 
      percent: latestRun ? (suggestions.some(s => s.title.includes('Leak')) ? 85 : 10) : 75,
      description: 'Checks for open listeners, uncleared timers, or uncollected pointers.',
      status: latestRun ? (suggestions.some(s => s.title.includes('Leak')) ? 'CRITICAL' : 'SAFE') : 'WARNING'
    },
    { 
      name: 'Infinite Loop Hazard', 
      percent: latestRun ? (suggestions.some(s => s.title.includes('Infinite')) ? 95 : 5) : 90,
      description: 'Scans for while(true) loops or statements lacking exit flags.',
      status: latestRun ? (suggestions.some(s => s.title.includes('Infinite')) ? 'CRITICAL' : 'SAFE') : 'CRITICAL'
    },
    { 
      name: 'Null Pointer Exception', 
      percent: latestRun ? (suggestions.some(s => s.title.includes('Null') || s.title.includes('Pointer')) ? 60 : 15) : 45,
      description: 'Evaluates unsafe member access chains or unvalidated method arguments.',
      status: latestRun ? (suggestions.some(s => s.title.includes('Null') || s.title.includes('Pointer')) ? 'WARNING' : 'SAFE') : 'WARNING'
    },
    { 
      name: 'Stack Overflow / Recursion', 
      percent: latestRun ? (suggestions.some(s => s.title.includes('Recursion') || s.title.includes('Fibonacci')) ? 90 : 0) : 80,
      description: 'Monitors deep nested recursions without bounding base cases.',
      status: latestRun ? (suggestions.some(s => s.title.includes('Recursion') || s.title.includes('Fibonacci')) ? 'CRITICAL' : 'SAFE') : 'CRITICAL'
    }
  ];

  // Helper color tags
  const getStatusColor = (status) => {
    switch (status) {
      case 'CRITICAL': return 'text-[var(--status-red-text)] bg-[var(--status-red-bg)] border-[var(--status-red-border)]';
      case 'WARNING': return 'text-[var(--status-orange-text)] bg-[var(--status-orange-bg)] border-[var(--status-orange-border)]';
      default: return 'text-[var(--status-green-text)] bg-[var(--status-green-bg)] border-[var(--status-green-border)]';
    }
  };

  const getRiskColorBar = (val) => {
    if (val >= 80) return 'bg-[var(--status-red-text)] shadow-[0_0_10px_var(--status-red-border)]';
    if (val >= 40) return 'bg-[var(--status-orange-text)] shadow-[0_0_10px_var(--status-orange-border)]';
    return 'bg-[var(--status-green-text)] shadow-[0_0_10px_var(--status-green-border)]';
  };

  return (
    <div className="space-y-6 max-h-screen overflow-y-auto pb-12 pr-1">
      {/* Header */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-extrabold text-brand-textBright uppercase tracking-wide flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-brand-accentBlue" />
            AI Bug Prediction Dashboard
          </h2>
          <p className="text-xs text-brand-textMuted mt-0.5">
            Predictive control-flow simulation and structural runtime warnings.
          </p>
        </div>
        <div className="text-[10px] text-brand-textMuted font-mono px-3 py-1 border border-brand-border bg-brand-panelLight rounded-lg uppercase">
          Source: {latestRun ? `Active ${language.toUpperCase()} file` : 'Static Demo Baseline'}
        </div>
      </div>

      {!latestRun && (
        <div className="p-4 border border-brand-accentPurple/20 bg-brand-accentPurple/[0.02] rounded-xl flex items-center gap-3 text-xs select-none">
          <Zap className="w-5 h-5 text-brand-accentPurple animate-bounce shrink-0" />
          <p className="text-brand-textMuted">
            <strong className="text-brand-textBright">Demo Mode Active:</strong> Paste and run review on your code in the <span className="text-brand-accentBlue font-bold">Code Reviewer</span> workspace to generate custom telemetry reports here!
          </p>
        </div>
      )}

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Risk Score Widget */}
        <div className="glass-panel border border-brand-border rounded-xl p-5 select-none flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-4">
              <Gauge className="w-4 h-4 text-brand-accentBlue" />
              Aggregate Code Risk
            </h4>

            <div className="flex flex-col items-center justify-center py-6">
              <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-brand-panelLight border border-brand-border">
                <div className="absolute inset-2 rounded-full border border-dashed border-brand-border" />
                <div className="flex flex-col items-center">
                  <span className={`text-4xl font-black font-mono ${score >= 80 ? 'text-[var(--status-green-text)]' : score >= 60 ? 'text-[var(--status-orange-text)]' : 'text-[var(--status-red-text)]'}`}>
                    {100 - score}%
                  </span>
                  <span className="text-[8px] font-bold text-brand-textMuted uppercase tracking-wider mt-1">
                    Risk Index
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-brand-border/40 pt-4 space-y-2.5 text-xs text-brand-textMuted">
            <div className="flex justify-between">
              <span>Predicted Runtime Bugs:</span>
              <span className="font-mono font-bold text-brand-textBright">{metrics.estimatedBugs}</span>
            </div>
            <div className="flex justify-between">
              <span>Static Critical Alerts:</span>
              <span className="font-mono font-bold text-[var(--status-red-text)]">{counts.critical}</span>
            </div>
            <div className="flex justify-between">
              <span>Overall Maintainability:</span>
              <span className="font-mono font-bold text-[var(--status-green-text)]">{metrics.maintainabilityIndex}%</span>
            </div>
          </div>
        </div>

        {/* Risk breakdown bars */}
        <div className="lg:col-span-2 glass-panel border border-brand-border rounded-xl p-5 select-none">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-5">
            <Activity className="w-4 h-4 text-brand-accentPurple" />
            Static Hazard telemetry
          </h4>

          <div className="space-y-4">
            {riskBreakdowns.map((risk, index) => (
              <div key={index} className="space-y-1.5 p-3 rounded-lg bg-brand-panelLight/40 border border-brand-border/40">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-brand-textBright">{risk.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-brand-textMuted">{risk.percent}% probability</span>
                    <span className={`text-[8px] font-black font-mono border px-1.5 py-0.5 rounded ${getStatusColor(risk.status)}`}>
                      {risk.status}
                    </span>
                  </div>
                </div>
                {/* Bar */}
                <div className="h-1.5 bg-brand-panel rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${getRiskColorBar(risk.percent)}`} 
                    style={{ width: `${risk.percent}%` }}
                  />
                </div>
                <p className="text-[10px] text-brand-textMuted leading-relaxed">{risk.description}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Specific Line Warnings */}
      <div className="glass-panel border border-brand-border rounded-xl p-5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-4">
          <ShieldAlert className="w-4 h-4 text-brand-accentBlue" />
          Active Predictive Warning Alerts ({suggestions.length || counts.critical + counts.warning})
        </h4>

        {suggestions.length === 0 ? (
          <div className="text-center py-6 text-xs text-brand-textMuted select-none flex flex-col items-center justify-center gap-2">
            <CheckCircle className="w-8 h-8 text-[var(--status-green-text)] animate-pulse" />
            <span>No warnings reported. Compile code triggers to load alerts.</span>
          </div>
        ) : (
          <div className="space-y-3">
            {suggestions.map((s, idx) => (
              <div 
                key={idx}
                className="flex items-start gap-4 p-3 bg-brand-panelLight border border-brand-border/60 hover:border-brand-accentPink/30 rounded-lg transition-colors select-none"
              >
                <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                  s.severity === 'critical' 
                    ? 'bg-[var(--status-red-bg)] text-[var(--status-red-text)] border border-[var(--status-red-border)]' 
                    : s.severity === 'warning' 
                      ? 'bg-[var(--status-orange-bg)] text-[var(--status-orange-text)] border border-[var(--status-orange-border)]' 
                      : 'bg-brand-accentBlue/10 text-brand-accentBlue border border-brand-accentBlue/20'
                }`}>
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-brand-textBright">{s.title}</span>
                    <span className="text-[9px] font-bold font-mono bg-brand-panel px-1.5 py-0.5 border border-brand-border text-brand-accentBlue rounded">
                      LINE {s.line}
                    </span>
                    <span className={`text-[8px] font-black uppercase font-mono px-1 rounded ${
                      s.severity === 'critical' ? 'text-[var(--status-red-text)] bg-[var(--status-red-bg)]' : 'text-[var(--status-orange-text)] bg-[var(--status-orange-bg)]'
                    }`}>
                      {s.severity}
                    </span>
                  </div>
                  <p className="text-xs text-brand-textMuted leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
