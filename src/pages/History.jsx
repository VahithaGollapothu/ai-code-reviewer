import React, { useState } from 'react';
import { 
  History as HistoryIcon, 
  Trash2, 
  ArrowRight, 
  Search, 
  FileText, 
  Layers,
  Database,
  ExternalLink
} from 'lucide-react';
import GlowCard from '../components/GlowCard';

export default function History({ 
  history = [], 
  onClearHistory, 
  onDeleteHistoryItem, 
  setActivePage, 
  setReviewContext 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.suggestions?.some(s => 
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) || searchTerm === '';

    const matchesLang = selectedLanguage === 'all' || item.language === selectedLanguage;

    return matchesSearch && matchesLang;
  });

  const handleOpenItem = (item) => {
    setReviewContext(item);
    setActivePage('reviewer');
  };

  const getLanguageColor = (lang) => {
    switch (lang) {
      case 'javascript': return 'text-amber-600 dark:text-yellow-400 border-amber-500/20 bg-amber-500/5';
      case 'typescript': return 'text-sky-600 dark:text-blue-400 border-sky-500/20 bg-sky-500/5';
      case 'python': return 'text-brand-accentBlue border-brand-accentBlue/20 bg-brand-accentBlue/5';
      case 'cpp': return 'text-brand-accentPurple border-brand-accentPurple/20 bg-brand-accentPurple/5';
      case 'go': return 'text-[var(--status-green-text)] border-[var(--status-green-border)] bg-[var(--status-green-bg)]';
      default: return 'text-brand-textMuted border-brand-border bg-brand-panelLight';
    }
  };

  return (
    <div className="space-y-6 max-h-screen overflow-y-auto pb-12 pr-1">
      {/* Header */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-extrabold text-brand-textBright uppercase tracking-wide flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-brand-accentBlue" />
            Review History
          </h2>
          <p className="text-xs text-brand-textMuted mt-0.5">
            Access previous diagnostic logs cached in browser local storage.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="px-3 py-1.5 border border-[var(--status-red-border)] hover:border-[var(--status-red-text)] rounded-lg text-xs font-bold text-[var(--status-red-text)] hover:bg-[var(--status-red-bg)] transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All History
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-brand-panel border border-brand-border p-4 rounded-xl select-none">
        {/* Search */}
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-brand-textMuted absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search within review alerts description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-brand-bg border border-brand-border rounded-lg pl-9 pr-4 py-2 text-xs text-brand-textBright placeholder:text-brand-textMuted focus:border-brand-accentBlue outline-none transition-colors"
          />
        </div>

        {/* Language Filter */}
        <select
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value)}
          className="bg-brand-bg border border-brand-border text-brand-textBright text-xs rounded-lg px-3 py-2 outline-none focus:border-brand-accentBlue transition-colors font-semibold"
        >
          <option value="all">All Languages</option>
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
          <option value="c">C</option>
          <option value="go">Go</option>
          <option value="php">PHP</option>
        </select>
      </div>

      {/* History Cards List */}
      {filteredHistory.length === 0 ? (
        <div className="glass-panel border border-brand-border rounded-xl p-12 text-center select-none flex flex-col items-center justify-center gap-3">
          <Database className="w-10 h-10 text-brand-textMuted animate-pulse" />
          <h3 className="text-sm font-semibold text-brand-textBright">No Scans Recorded</h3>
          <p className="text-xs text-brand-textMuted max-w-[300px] leading-relaxed">
            There are no logs matching your queries. Run AI review diagnostics in the workspace.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHistory.map((item) => (
            <GlowCard 
              key={item.id} 
              glowColor={item.score >= 80 ? 'blue' : item.score >= 65 ? 'purple' : 'pink'}
              className="p-5 flex flex-col justify-between h-48 select-none"
              hoverGlow={true}
            >
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-bold px-2 py-0.5 border rounded uppercase font-mono ${getLanguageColor(item.language)}`}>
                      {item.language}
                    </span>
                    <span className="text-[10px] text-brand-textMuted font-mono">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {/* Score Indicator */}
                  <span className={`text-sm font-bold font-mono ${
                    item.score >= 80 
                      ? 'text-brand-accentBlue' 
                      : item.score >= 65 
                        ? 'text-[var(--status-orange-text)]' 
                        : 'text-[var(--status-red-text)]'
                  }`}>
                    {item.score}% score
                  </span>
                </div>

                <div className="mt-3.5 space-y-1">
                  <p className="text-xs font-semibold text-brand-textBright truncate">
                    Scan Report #{item.id.slice(-6)}
                  </p>
                  <p className="text-[11px] text-brand-textMuted line-clamp-2">
                    {item.suggestions?.[0]?.title || 'No issues found'} {item.suggestions?.length > 1 ? `and ${item.suggestions.length - 1} other issues.` : ''}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between border-t border-brand-border/40 pt-3 mt-4">
                <span className="text-[10px] text-brand-textMuted font-mono">
                  Issues count: {item.counts?.total || 0}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="p-1.5 bg-brand-panelLight text-brand-textMuted hover:text-[var(--status-red-text)] border border-brand-border hover:border-[var(--status-red-border)] rounded transition-colors"
                    title="Delete log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                   <button
                    onClick={() => handleOpenItem(item)}
                    className="px-3 py-1 bg-brand-panelLight border border-brand-border hover:border-transparent hover:bg-gradient-neon text-brand-accentBlue hover:text-white dark:hover:text-brand-bg rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                  >
                    Load Workspace <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </GlowCard>
          ))}
        </div>
      )}
    </div>
  );
}
