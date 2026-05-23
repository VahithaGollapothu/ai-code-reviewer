import React from 'react';
import { 
  LayoutDashboard, 
  Code, 
  Bug, 
  FileSearch, 
  History, 
  Settings, 
  Cpu,
  Sun,
  Moon
} from 'lucide-react';

export default function Sidebar({ activePage, setActivePage, theme }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'reviewer', label: 'Code Reviewer', icon: Code },
    { id: 'predictor', label: 'Bug Predictor', icon: Bug },
    { id: 'explainer', label: 'Code Explainer', icon: FileSearch },
    { id: 'history', label: 'Review History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-brand-panel border-r border-brand-border h-screen flex flex-col justify-between shrink-0 select-none z-30 transition-colors duration-300">
      {/* Header / Logo */}
      <div className="p-6 border-b border-brand-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-neon flex items-center justify-center shadow-glow-blue">
            <Cpu className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide text-brand-textBright bg-clip-text text-transparent bg-gradient-neon">
              NEOCORE
            </h1>
            <p className="text-[10px] text-brand-accentBlue tracking-widest font-mono uppercase font-bold">
              AI Reviewer
            </p>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive 
                  ? 'bg-brand-accentPurple text-white font-bold shadow-sm' 
                  : 'text-brand-textMuted hover:text-brand-textBright hover:bg-brand-panelLight'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${
                isActive 
                  ? 'text-white' 
                  : 'text-brand-textMuted group-hover:text-brand-accentBlue'
              }`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* System Status Footer */}
      <div className="p-4 border-t border-brand-border bg-brand-bg/40 font-mono text-[10.5px] text-brand-textMuted select-none space-y-1">
        <div className="flex items-center justify-between">
          <span>ENGINE STATUS:</span>
          <span className="text-brand-accentBlue font-bold">STANDBY</span>
        </div>
        <div className="flex items-center justify-between">
          <span>CORE DIALECT:</span>
          <span className="text-brand-accentPurple font-bold">AST_PARSER</span>
        </div>
        <div className="flex items-center justify-between">
          <span>VERSION HASH:</span>
          <span>v1.2.4-beta</span>
        </div>
      </div>
    </aside>
  );
}
