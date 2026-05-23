import React, { useState, useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, ChevronDown, ChevronUp, Circle } from 'lucide-react';

export default function Terminal({ logs = [], isAnalyzing = false }) {
  const [isOpen, setIsOpen] = useState(true);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const bottomRef = useRef(null);

  // Default terminal intro
  useEffect(() => {
    setTerminalLogs([
      { type: 'info', text: 'NEOCORE CLI v1.2.4 Initialized.' },
      { type: 'info', text: 'Type active. Port listener active on localhost:5500.' },
      { type: 'success', text: 'AI Analyzer cores: STANDBY. Ready to process.' }
    ]);
  }, []);

  // Monitor analysis status to push compilation logs
  useEffect(() => {
    if (isAnalyzing) {
      setIsOpen(true);
      setTerminalLogs(prev => [
        ...prev,
        { type: 'input', text: 'neocore analyze --target workspace.src' },
        { type: 'info', text: 'Initializing lexical analyzer... Reading character streams' },
        { type: 'info', text: 'Building Abstract Syntax Tree (AST) structures...' }
      ]);

      const steps = [
        { type: 'info', delay: 400, text: 'Scanning logic paths for control flows...' },
        { type: 'info', delay: 700, text: 'Querying heuristics model for memory allocations...' },
        { type: 'warning', delay: 1100, text: 'Pattern mismatch detected: verification stack flags resource risks.' },
        { type: 'success', delay: 1400, text: 'Review report compilation completed. JSON formatted.' }
      ];

      steps.forEach(step => {
        setTimeout(() => {
          setTerminalLogs(prev => [...prev, { type: step.type, text: step.text }]);
        }, step.delay);
      });
    }
  }, [isAnalyzing]);

  // Hook new external logs
  useEffect(() => {
    if (logs.length > 0) {
      setTerminalLogs(prev => [...prev, ...logs]);
    }
  }, [logs]);

  // Auto-scroll to bottom of logs
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs, isOpen]);

  const getLogColor = (type) => {
    switch (type) {
      case 'input': return 'text-brand-accentBlue';
      case 'error': return 'text-[var(--status-red-text)]';
      case 'warning': return 'text-[var(--status-orange-text)]';
      case 'success': return 'text-[var(--status-green-text)]';
      default: return 'text-brand-textMuted';
    }
  };

  return (
    <div className="border border-brand-border bg-brand-panelLight rounded-xl overflow-hidden shadow-glow-card transition-all duration-300">
      {/* Terminal Title Bar */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between px-5 py-2.5 bg-brand-panel border-b border-brand-border cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-brand-accentBlue animate-pulse" />
          <span className="text-xs font-mono font-bold tracking-wider text-brand-textBright">DEVELOPER_CONSOLE (neocore-shell)</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Circle className="w-2.5 h-2.5 fill-red-500 text-transparent" />
            <Circle className="w-2.5 h-2.5 fill-yellow-500 text-transparent" />
            <Circle className="w-2.5 h-2.5 fill-green-500 text-transparent" />
          </div>
          <button className="text-brand-textMuted hover:text-brand-textBright transition-colors">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Terminal Output */}
      {isOpen && (
        <div className="p-4 h-48 overflow-y-auto font-mono text-xs leading-relaxed space-y-1.5 scrollbar-thin select-all">
          {terminalLogs.map((log, index) => (
            <div key={index} className="flex items-start gap-1">
              <span className="text-brand-accentPurple shrink-0 select-none">&gt;</span>
              {log.type === 'input' && <span className="text-brand-textBright shrink-0 select-none">$</span>}
              <p className={`${getLogColor(log.type)} whitespace-pre-wrap break-all`}>
                {log.text}
              </p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
