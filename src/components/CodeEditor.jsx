import React, { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Upload, FileCode, Check, AlertCircle } from 'lucide-react';
import { SUPPORTED_LANGUAGES, detectLanguage } from '../utils/languageDetector';

export default function CodeEditor({ 
  theme,
  code, 
  setCode, 
  language, 
  setLanguage, 
  highlightedLine, 
  suggestions = [] 
}) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);
  const [dragActive, setDragActive] = useState(false);
  const [copied, setCopied] = useState(false);

  // Update Monaco theme dynamically when React theme state changes
  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(theme === 'dark' ? 'neoDark' : 'neoLight');
    }
  }, [theme]);

  // Handle Monaco Mount
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Define custom dark theme (forest-obsidian)
    monaco.editor.defineTheme('neoDark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '829c97', fontStyle: 'italic' },
        { token: 'keyword', foreground: '6fcf97', fontStyle: 'bold' },
        { token: 'identifier', foreground: 'eef7f5' },
        { token: 'string', foreground: '2fa084' },
        { token: 'number', foreground: '6fcf97' },
        { token: 'regexp', foreground: 'fb923c' },
        { token: 'type', foreground: '2fa084', fontStyle: 'italic' }
      ],
      colors: {
        'editor.background': '#12201d',
        'editor.foreground': '#eef7f5',
        'editor.lineHighlightBackground': '#182b27',
        'editorLineNumber.foreground': '#556b67',
        'editorLineNumber.activeForeground': '#6fcf97',
        'editor.selectionBackground': '#223c37',
        'editor.inactiveSelectionBackground': '#1a2c29'
      }
    });

    // Define custom light theme matching the Color Hunt palette (eeeeee, 6fcf97, 2fa084, 1f6f5f)
    monaco.editor.defineTheme('neoLight', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '556b67', fontStyle: 'italic' },
        { token: 'keyword', foreground: '1f6f5f', fontStyle: 'bold' },
        { token: 'identifier', foreground: '122421' },
        { token: 'string', foreground: '2fa084' },
        { token: 'number', foreground: '2fa084' },
        { token: 'regexp', foreground: 'ea580c' },
        { token: 'type', foreground: '1f6f5f', fontStyle: 'italic' }
      ],
      colors: {
        'editor.background': '#ffffff',
        'editor.foreground': '#122421',
        'editor.lineHighlightBackground': '#f5f5f5',
        'editorLineNumber.foreground': '#829c97',
        'editorLineNumber.activeForeground': '#1f6f5f',
        'editor.selectionBackground': '#d4d9d7',
        'editor.inactiveSelectionBackground': '#eef1ef'
      }
    });

    monaco.editor.setTheme(theme === 'dark' ? 'neoDark' : 'neoLight');
  };

  // Listen to Highlighted Line changes and apply decorations
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;

    const editor = editorRef.current;
    const monaco = monacoRef.current;

    let newDecorations = [];

    // 1. Highlight standard bug suggestions in red/orange margins
    if (suggestions.length > 0) {
      newDecorations = suggestions.map(s => {
        const isCritical = s.severity === 'critical';
        const isWarning = s.severity === 'warning';
        return {
          range: new monaco.Range(s.line, 1, s.line, 1),
          options: {
            isWholeLine: false,
            glyphMarginClassName: isCritical 
              ? 'monaco-glyph-critical' 
              : isWarning 
                ? 'monaco-glyph-warning' 
                : 'monaco-glyph-info',
            glyphMarginHoverMessage: { value: `**${s.title}**\n\n${s.description}` },
          }
        };
      });
    }

    // 2. Focus and highlight the currently selected line
    if (highlightedLine) {
      newDecorations.push({
        range: new monaco.Range(highlightedLine, 1, highlightedLine, 1),
        options: {
          isWholeLine: true,
          className: 'bg-brand-accentPink/10 border-l-4 border-brand-accentPink',
          marginClassName: 'bg-brand-accentPink/15'
        }
      });
      
      // Scroll to that line
      setTimeout(() => {
        editor.revealLineInCenter(highlightedLine);
      }, 50);
    }

    // Apply decorations
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);

  }, [highlightedLine, suggestions, code]);

  // Drag and Drop File Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      readFile(file);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      readFile(e.target.files[0]);
    }
  };

  const readFile = (file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setCode(content);
      const autoLang = detectLanguage(content, file.name);
      setLanguage(autoLang);
    };
    reader.readAsText(file);
  };

  // Copy code to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="flex flex-col h-full bg-brand-panel rounded-xl border border-brand-border overflow-hidden relative"
      onDragEnter={handleDrag}
    >
      {/* File Drag Overlay */}
      {dragActive && (
        <div 
          className="absolute inset-0 bg-brand-bg/90 border-2 border-dashed border-brand-accentBlue z-50 flex flex-col items-center justify-center gap-4 transition-all"
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className="w-16 h-16 text-brand-accentBlue animate-bounce" />
          <p className="text-lg font-semibold text-brand-textBright">Drop your source file here</p>
          <p className="text-xs text-brand-textMuted">Supports .py, .js, .ts, .java, .cpp, .c, .go, .php</p>
        </div>
      )}

      {/* Editor Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-brand-border bg-brand-panelLight shrink-0 select-none">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-brand-accentBlue" />
            <span className="text-xs font-semibold text-brand-textBright tracking-wider font-mono">WORKSPACE.editor</span>
          </div>

          {/* Language Selector */}
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-brand-panel border border-brand-border text-brand-textBright text-xs rounded-lg px-2 py-1 outline-none focus:border-brand-accentBlue transition-colors font-mono font-semibold"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>{lang.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button 
            onClick={handleCopy}
            className="px-3 py-1 bg-brand-panel border border-brand-border rounded-lg text-[11px] font-semibold text-brand-textMuted hover:text-brand-textBright transition-all flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[var(--status-green-text)]" /> : null}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>

          {/* Upload Button */}
          <label className="px-3 py-1 bg-gradient-neon text-white dark:text-brand-bg rounded-lg text-[11px] font-bold cursor-pointer hover:shadow-glow-blue transition-all flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5 text-white dark:text-brand-bg" />
            Upload File
            <input 
              type="file" 
              className="hidden" 
              onChange={handleFileInput}
              accept=".py,.js,.jsx,.ts,.tsx,.java,.cpp,.c,.go,.php"
            />
          </label>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 w-full relative">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(val) => setCode(val || '')}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            fontFamily: "'Fira Code', 'Courier New', monospace",
            minimap: { enabled: false },
            lineNumbers: 'on',
            glyphMargin: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 12 },
            wordWrap: 'on',
          }}
          loading={
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-brand-panel text-brand-textMuted select-none">
              <div className="w-10 h-10 border-2 border-t-brand-accentBlue border-brand-border rounded-full animate-spin" />
              <p className="text-xs font-mono">Initializing Monaco Core...</p>
            </div>
          }
        />
      </div>
    </div>
  );
}
