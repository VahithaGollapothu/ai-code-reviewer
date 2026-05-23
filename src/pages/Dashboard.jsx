import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { 
  ShieldCheck, 
  Code, 
  Activity, 
  AlertTriangle,
  History, 
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import GlowCard from '../components/GlowCard';

export default function Dashboard({ history = [], setActivePage, setReviewContext }) {
  
  // Create mock data if history is empty
  const chartData = history.length > 0 
    ? history.slice().reverse().map((item, idx) => ({
        name: `Rev #${history.length - idx}`,
        score: item.score
      }))
    : [
        { name: 'Scan #1', score: 65 },
        { name: 'Scan #2', score: 72 },
        { name: 'Scan #3', score: 80 },
        { name: 'Scan #4', score: 88 },
        { name: 'Scan #5', score: 82 },
        { name: 'Scan #6', score: 91 }
      ];

  const totalReviews = Math.max(history.length, 6);
  const avgScore = history.length > 0 
    ? Math.round(history.reduce((acc, curr) => acc + curr.score, 0) / history.length) 
    : 80;
  const criticalCount = history.length > 0
    ? history.reduce((acc, curr) => acc + (curr.counts?.critical || 0), 0)
    : 4;
  const totalBugsPrevented = history.length > 0
    ? history.reduce((acc, curr) => acc + (curr.counts?.total || 0), 0)
    : 18;

  const handleResumeHistory = (item) => {
    setReviewContext(item);
    setActivePage('reviewer');
  };

  return (
    <div className="space-y-6 max-h-screen overflow-y-auto pb-12 pr-1">
      {/* Welcome banner */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-extrabold text-brand-textBright uppercase tracking-wide">Developer Analytics</h2>
          <p className="text-xs text-brand-textMuted mt-0.5">Overview of local code assets quality metrics.</p>
        </div>
        <div className="text-[10px] text-brand-textMuted font-mono px-3 py-1 border border-brand-border bg-brand-panelLight rounded-lg">
          ENV: LOCAL_HOST // CONNECTED
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlowCard glowColor="blue" hoverGlow={false} className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-brand-textMuted uppercase tracking-wider">Total Scans</p>
              <h3 className="text-2xl font-black text-brand-textBright font-mono mt-1">{totalReviews}</h3>
            </div>
            <div className="p-2 bg-brand-accentBlue/10 rounded-lg text-brand-accentBlue">
              <Code className="w-5 h-5" />
            </div>
          </div>
        </GlowCard>

        <GlowCard glowColor="purple" hoverGlow={false} className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-brand-textMuted uppercase tracking-wider">Average Health</p>
              <h3 className="text-2xl font-black text-brand-accentBlue font-mono mt-1">{avgScore}%</h3>
            </div>
            <div className="p-2 bg-brand-accentPurple/10 rounded-lg text-brand-accentPurple">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
          </div>
        </GlowCard>

        <GlowCard glowColor="pink" hoverGlow={false} className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-brand-textMuted uppercase tracking-wider">Critical Failures</p>
              <h3 className="text-2xl font-black text-[var(--status-red-text)] font-mono mt-1">{criticalCount}</h3>
            </div>
            <div className="p-2 bg-[var(--status-red-bg)] border border-[var(--status-red-border)]/30 rounded-lg text-[var(--status-red-text)]">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </GlowCard>

        <GlowCard glowColor="green" hoverGlow={false} className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-brand-textMuted uppercase tracking-wider">Bugs Prevented</p>
              <h3 className="text-2xl font-black text-[var(--status-green-text)] font-mono mt-1">{totalBugsPrevented}</h3>
            </div>
            <div className="p-2 bg-[var(--status-green-bg)] rounded-lg text-[var(--status-green-text)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
        </GlowCard>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quality over time chart */}
        <div className="lg:col-span-2 glass-panel border border-brand-border rounded-xl p-5 select-none">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-accentBlue" />
              Code Quality Index progression
            </h4>
            <span className="text-[10px] text-brand-accentBlue font-bold font-mono">SCORES 0 - 100%</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-line-stroke)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--chart-line-stroke)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid-stroke)" />
                <XAxis dataKey="name" stroke="var(--chart-axis-color)" fontSize={10} tickLine={false} />
                <YAxis stroke="var(--chart-axis-color)" fontSize={10} domain={[40, 100]} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--chart-tooltip-bg)', border: '1px solid var(--chart-tooltip-border)', borderRadius: '8px' }}
                  labelStyle={{ color: 'var(--chart-tooltip-label)', fontSize: '10px', fontFamily: 'monospace' }}
                  itemStyle={{ color: 'var(--chart-tooltip-item)', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="score" stroke="var(--chart-line-stroke)" strokeWidth={2} fillOpacity={1} fill="url(#scoreGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Language stats card */}
        <div className="glass-panel border border-brand-border rounded-xl p-5 select-none flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-4">
              <Award className="w-4 h-4 text-brand-accentPurple" />
              Reviewed Languages
            </h4>

            <div className="space-y-3">
              {[
                { name: 'JavaScript / TypeScript', count: 6, fill: 'bg-amber-500/15 text-amber-700' },
                { name: 'Python', count: 4, fill: 'bg-brand-accentBlue/20 text-brand-accentBlue' },
                { name: 'C / C++', count: 2, fill: 'bg-brand-accentPurple/20 text-brand-accentPurple' },
                { name: 'Go', count: 1, fill: 'bg-[var(--status-green-bg)] text-[var(--status-green-text)]' }
              ].map((lang) => (
                <div key={lang.name} className="flex justify-between items-center text-xs">
                  <span className="text-brand-textBright">{lang.name}</span>
                  <span className={`px-2 py-0.5 rounded font-mono font-bold ${lang.fill}`}>
                    {lang.count} scans
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-brand-border/40 pt-4 mt-4">
            <button 
              onClick={() => setActivePage('reviewer')}
              className="w-full py-2.5 bg-gradient-neon text-white dark:text-brand-bg text-xs font-bold rounded-lg hover:shadow-glow-blue flex items-center justify-center gap-2 transition-all"
            >
              START NEW CODE SCAN <ArrowRight className="w-3.5 h-3.5 text-white dark:text-brand-bg" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Reviews history list */}
      <div className="glass-panel border border-brand-border rounded-xl p-5">
        <div className="flex justify-between items-center mb-4 select-none">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2">
            <History className="w-4 h-4 text-brand-accentBlue" />
            Recent Static Reviews
          </h4>
          <button 
            onClick={() => setActivePage('history')}
            className="text-[10px] text-brand-accentBlue hover:text-brand-textBright font-semibold tracking-wider uppercase transition-colors"
          >
            view full archive
          </button>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-8 text-xs text-brand-textMuted select-none">
            No code review history found. Once you analyze code, your runs will be saved here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-brand-textMuted select-none">
              <thead>
                <tr className="border-b border-brand-border text-brand-textBright text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-2.5">Date</th>
                  <th>Language</th>
                  <th>Score</th>
                  <th>Criticals</th>
                  <th>Warnings</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40 font-mono">
                {history.slice(0, 4).map((item) => (
                  <tr key={item.id} className="hover:bg-brand-panelLight/40 transition-colors">
                    <td className="py-3 text-brand-textBright">{new Date(item.timestamp).toLocaleDateString()}</td>
                    <td className="uppercase text-brand-accentBlue font-bold">{item.language}</td>
                    <td className="text-[var(--status-green-text)] font-bold">{item.score}%</td>
                    <td className="text-[var(--status-red-text)]">{item.counts?.critical || 0}</td>
                    <td className="text-[var(--status-orange-text)]">{item.counts?.warning || 0}</td>
                    <td className="text-right">
                      <button 
                        onClick={() => handleResumeHistory(item)}
                        className="px-2 py-1 bg-brand-panel border border-brand-border rounded hover:bg-brand-accentBlue hover:text-brand-bg hover:border-transparent transition-all"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
