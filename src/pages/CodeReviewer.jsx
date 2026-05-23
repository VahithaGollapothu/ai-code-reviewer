import React, { useState, useEffect } from 'react';
import CodeEditor from '../components/CodeEditor';
import Suggestions from '../components/Suggestions';
import QualityScore from '../components/QualityScore';
import Terminal from '../components/Terminal';
import { Cpu, RotateCcw, Play, Download, HelpCircle, FileJson } from 'lucide-react';
import { analyzeCode } from '../utils/aiService';

// Pre-baked templates for demo ease
const TEMPLATES = {
  javascript_leak: `// Unsafe Event Listener Leak & Deep Object Access
const userSession = {
  active: true,
  data: {
    profile: {
      name: "Neo"
    }
  }
};

function setupScrollTracker() {
  window.addEventListener('scroll', (e) => {
    // Memory leak: handler not removed when teardown triggers
    // Null pointer: deep access without optional chaining
    const profileName = userSession.data.profile.name;
    console.log("Scrolling for: ", profileName);
  });
}

function initInterval() {
  // Memory leak: interval never cleared
  setInterval(() => {
    console.log("Checking session status...");
  }, 1000);
}

setupScrollTracker();
initInterval();`,

  python_default: `# Python Mutable Default Arguments & Naive Fibonacci Recursion
import time

def process_batch(items=[]):
    # Bug: items list is created once and reused on subsequent calls
    items.append("PROCESSED_" + str(time.time()))
    print("Batch processes: ", items)
    return items

def fib(n):
    # Performance risk: naive recursive O(2^N)
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

process_batch()
process_batch() # Reuses the same list!
print("Fibonacci 10: ", fib(10))`,

  cpp_leak: `// C++ raw allocation and infinite loops
#include <iostream>

void leakMemory() {
  // Critical: allocation without matching delete
  int* buffer = new int[1024];
  buffer[0] = 42;
  std::cout << "Data: " << buffer[0] << std::endl;
}

void processLoop() {
  // Critical: infinite loop blocks thread execution
  while (true) {
    std::cout << "Running loop step..." << std::endl;
    // Missing exit condition
  }
}

int main() {
  leakMemory();
  processLoop();
  return 0;
}`,

  security_eval: `// Critical security vulnerability
function executeQuery(expression) {
  // Security hazard: eval executes arbitrary command text
  const result = eval(expression);
  console.log("Query outcome: ", result);
  return result;
}

try {
  executeQuery("2 + 2");
} catch (e) {
  // Style warning: empty catch block silences errors
}
`
};

export default function CodeReviewer({ 
  theme,
  reviewContext, 
  setReviewContext, 
  onSaveHistory 
}) {
  const [code, setCode] = useState(TEMPLATES.javascript_leak);
  const [language, setLanguage] = useState('javascript');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [highlightedLine, setHighlightedLine] = useState(null);
  const [results, setResults] = useState(null);
  const [terminalLogs, setTerminalLogs] = useState([]);

  // Load from reviewContext if redirected (e.g. from Dashboard / History)
  useEffect(() => {
    if (reviewContext) {
      setCode(reviewContext.code);
      setLanguage(reviewContext.language);
      setResults({
        score: reviewContext.score,
        metrics: reviewContext.metrics,
        suggestions: reviewContext.suggestions,
        counts: reviewContext.counts,
        explanation: reviewContext.explanation
      });
      // Clear out context after loading
      setReviewContext(null);
    }
  }, [reviewContext, setReviewContext]);

  // Reset scroll position on mount & selection to prevent autofocus scroll clipping
  useEffect(() => {
    const resetScroll = () => {
      window.scrollTo(0, 0);
      const mainEl = document.querySelector('main');
      if (mainEl) {
        mainEl.scrollTop = 0;
      }
      const parentEl = mainEl?.querySelector('.relative.z-10');
      if (parentEl) {
        parentEl.scrollTop = 0;
      }
    };
    resetScroll();
    const timer = setTimeout(resetScroll, 300);
    return () => clearTimeout(timer);
  }, []);


  const handleTemplateSelect = (e) => {
    const key = e.target.value;
    if (TEMPLATES[key]) {
      setCode(TEMPLATES[key]);
      if (key.includes('javascript') || key.includes('security')) {
        setLanguage('javascript');
      } else if (key.includes('python')) {
        setLanguage('python');
      } else if (key.includes('cpp')) {
        setLanguage('cpp');
      }
      setResults(null);
      setHighlightedLine(null);
    }
  };

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    
    setIsAnalyzing(true);
    setResults(null);
    setHighlightedLine(null);
    setTerminalLogs([]);

    try {
      const response = await analyzeCode(code, language);
      setResults(response);

      // Save to global history
      onSaveHistory({
        code,
        language,
        score: response.score,
        metrics: response.metrics,
        suggestions: response.suggestions,
        counts: response.counts,
        explanation: response.explanation
      });

      if (response.error) {
        setTerminalLogs([{ type: 'warning', text: response.error }]);
      }

    } catch (err) {
      console.error(err);
      setTerminalLogs([{ type: 'error', text: `Fatal analysis failure: ${err.message}` }]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectLine = (lineNum) => {
    setHighlightedLine(lineNum);
  };

  // Directly apply the optimized patch back to editor
  const handleApplyFix = (suggestion) => {
    const codeLines = code.split('\n');
    if (suggestion.line > 0 && suggestion.line <= codeLines.length) {
      codeLines[suggestion.line - 1] = suggestion.optimizedCode;
      setCode(codeLines.join('\n'));
      
      // Update terminal
      setTerminalLogs(prev => [
        ...prev,
        { type: 'success', text: `Patched line ${suggestion.line} successfully with optimized code.` }
      ]);
    }
  };

  const handleReset = () => {
    setCode('');
    setResults(null);
    setHighlightedLine(null);
  };

  // Export static reports
  const handleExportText = () => {
    if (!results) return;

    let report = `NEOCORE AI CODE REVIEW REPORT\n`;
    report += `===============================\n`;
    report += `Date: ${new Date().toLocaleString()}\n`;
    report += `Language: ${language.toUpperCase()}\n`;
    report += `Overall Health Index: ${results.score}/100\n`;
    report += `-------------------------------\n`;
    report += `Metrics:\n`;
    report += ` - Cyclomatic Complexity: ${results.metrics?.cyclomaticComplexity}\n`;
    report += ` - Maintainability Index: ${results.metrics?.maintainabilityIndex}%\n`;
    report += ` - Cognitive Complexity: ${results.metrics?.cognitiveComplexity}\n`;
    report += ` - Estimated Bugs: ${results.metrics?.estimatedBugs}\n`;
    report += `-------------------------------\n`;
    report += `Defects / Suggestions list (${results.suggestions?.length || 0}):\n\n`;

    results.suggestions?.forEach((s, idx) => {
      report += `[#${idx + 1}] Category: ${s.category.toUpperCase()} | Severity: ${s.severity.toUpperCase()}\n`;
      report += `Line: ${s.line}\n`;
      report += `Title: ${s.title}\n`;
      report += `Detail: ${s.description}\n`;
      if (s.originalCode) {
        report += `Original:  ${s.originalCode.trim()}\n`;
        report += `Optimized: ${s.optimizedCode.trim()}\n`;
      }
      report += `-------------------------------\n`;
    });

    const element = document.createElement("a");
    const file = new Blob([report], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `neocore_review_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleExportJson = () => {
    if (!results) return;
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify({ code, language, ...results }, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `neocore_report_${Date.now()}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const activeProvider = localStorage.getItem('ai_reviewer_provider') || 'groq';

  return (
    <div className="flex flex-col gap-6 h-full overflow-hidden pb-4">
      {/* Workspace Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 select-none shrink-0">
        <div>
          <h2 className="text-xl font-extrabold text-brand-textBright uppercase tracking-wide flex items-center gap-2">
            <Cpu className="w-5 h-5 text-brand-accentBlue animate-pulse" />
            AI Code Reviewer
          </h2>
          <p className="text-xs text-brand-textMuted mt-0.5">
            Core static compiler checking AST signatures.
          </p>
        </div>

        {/* Templates and triggers */}
        <div className="flex items-center gap-3">
          <select
            onChange={handleTemplateSelect}
            className="bg-brand-panel border border-brand-border text-brand-textBright text-xs rounded-xl px-3 py-2 outline-none focus:border-brand-accentBlue transition-colors font-semibold"
          >
            <option value="">Load Template (Test Case)</option>
            <option value="javascript_leak">JS Event Listener Leak</option>
            <option value="python_default">Python Mutable Defaults</option>
            <option value="cpp_leak">C++ Raw Pointer Leak</option>
            <option value="security_eval">Security Vulnerability (eval)</option>
          </select>

          <button
            onClick={handleReset}
            title="Reset Workspace"
            className="p-2 bg-brand-panelLight border border-brand-border text-brand-textMuted hover:text-brand-textBright rounded-xl hover:bg-brand-panel transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !code.trim()}
            className={`px-5 py-2 bg-gradient-neon text-white dark:text-brand-bg font-extrabold text-xs tracking-wider uppercase rounded-xl hover:shadow-glow-blue flex items-center gap-2 transition-all ${
              isAnalyzing || !code.trim() ? 'opacity-50 cursor-not-allowed shadow-none' : ''
            }`}
          >
            <Play className="w-4 h-4 text-white dark:text-brand-bg fill-white dark:fill-brand-bg" />
            {isAnalyzing ? 'Analyzing...' : 'RUN AI DIAGNOSTICS'}
          </button>
        </div>
      </div>

      {/* Main Grid: Code Editor & Analysis Panel */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-0">
        
        {/* Editor (Col span 3) */}
        <div className="lg:col-span-3 flex flex-col min-h-0">
          <CodeEditor
            theme={theme}
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
            highlightedLine={highlightedLine}
            suggestions={results?.suggestions || []}
          />
        </div>

        {/* Suggestion Panel & Metrics (Col span 2) */}
        <div className="lg:col-span-2 flex flex-col gap-6 min-h-0 overflow-y-auto">
          {isAnalyzing ? (
            /* Skeleton Loading states */
            <div className="glass-panel border border-brand-border rounded-xl p-6 h-full flex flex-col items-center justify-center gap-4 animate-pulse select-none">
              <div className="w-16 h-16 rounded-full border-4 border-dashed border-brand-accentBlue animate-spin" />
              <div className="space-y-2 text-center w-full max-w-[200px]">
                <div className="h-4 bg-brand-panelLight rounded w-3/4 mx-auto" />
                <div className="h-3 bg-brand-panelLight rounded w-1/2 mx-auto" />
              </div>
            </div>
          ) : results ? (
            <>
              {/* Score card */}
              <div className="glass-panel border border-brand-border rounded-xl p-4 shrink-0">
                <div className="flex justify-between items-center mb-2 px-1 select-none">
                  <h4 className="text-[10px] font-bold text-brand-textMuted uppercase tracking-widest">Compiler Metrics</h4>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleExportText}
                      title="Export report as Plaintext"
                      className="p-1.5 bg-brand-panelLight hover:bg-brand-panel rounded text-brand-textMuted hover:text-brand-accentBlue border border-brand-border transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={handleExportJson}
                      title="Export report as JSON"
                      className="p-1.5 bg-brand-panelLight hover:bg-brand-panel rounded text-brand-textMuted hover:text-brand-accentPurple border border-brand-border transition-colors"
                    >
                      <FileJson className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-around gap-4 flex-wrap">
                  <QualityScore score={results.score} counts={results.counts} />
                </div>
              </div>

              {/* Suggestions items */}
              <div className="flex-1 min-h-0 bg-brand-panel border border-brand-border rounded-xl p-4 overflow-y-auto">
                <Suggestions
                  suggestions={results.suggestions}
                  onSelectLine={handleSelectLine}
                  onApplyFix={handleApplyFix}
                  activeLine={highlightedLine}
                />
              </div>
            </>
          ) : (
            /* Empty state */
            <div className="glass-panel border border-brand-border rounded-xl p-8 text-center flex flex-col items-center justify-center h-full select-none">
              <Cpu className="w-12 h-12 text-brand-accentBlue/40 mb-3 animate-pulse" />
              <h3 className="text-sm font-semibold text-brand-textBright">AST Ready for Analysis</h3>
              <p className="text-xs text-brand-textMuted mt-1.5 max-w-[280px]">
                Click "Run AI Diagnostics" above or load one of the test templates to analyze.
              </p>
              {activeProvider !== 'mock' && (
                <span className="mt-3 text-[10px] bg-brand-accentPurple/10 text-brand-accentPurple px-2.5 py-0.5 rounded font-mono font-bold">
                  API Key Active: {activeProvider.toUpperCase()}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Terminal View at Bottom */}
      <div className="shrink-0 select-none">
        <Terminal logs={terminalLogs} isAnalyzing={isAnalyzing} />
      </div>
    </div>
  );
}
