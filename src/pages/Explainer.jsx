import React, { useState } from 'react';
import { 
  FileSearch, 
  BrainCircuit, 
  Clock, 
  HardDrive, 
  HelpCircle, 
  Layers,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import FlowVisualizer from '../components/FlowVisualizer';
import GlowCard from '../components/GlowCard';

export default function Explainer({ history = [] }) {
  const [mode, setMode] = useState('technical'); // 'technical' | 'beginner'
  
  // Get latest analysis or fall back to mock
  const latestRun = history.length > 0 ? history[0] : null;

  const code = latestRun ? latestRun.code : `function greetUser(users) {
  if (!users) return;
  
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    console.log("Welcome to NeoCore, " + user.name);
  }
}`;
  
  const language = latestRun ? latestRun.language : 'javascript';
  const explanation = latestRun ? latestRun.explanation : {
    beginner: "This code is like a greeter at a store entrance. First, it checks if there is actually a list of users. If the list is empty or doesn't exist, it simply stops. If there are users in line, it goes through them one by one. For each person, it looks up their name and prints out a welcome message. It repeats this until everybody in the list has been welcomed.",
    technical: "The function performs a boundary validation check on the 'users' array parameter. Upon successful validation, it enters an iterative linear traversal (for-loop) over the array. Within each iteration, it indexes individual user objects, references the 'name' property, and executes a console logging operation.",
    stepByStep: [
      "Validate user array input for null/undefined parameters.",
      "Initialize iterative variable i at index 0.",
      "Check condition i < users.length to step through loop.",
      "Access userObject at offset index i.",
      "Concatenate welcome string with userObject.name.",
      "Log formatted output to the developer console.",
      "Increment index variable i and loop back."
    ],
    timeComplexity: "O(N) - Linear time proportional to list size.",
    spaceComplexity: "O(1) - Constant stack space allocated.",
    useCases: "Used in user authentication onboarding logs, dynamic landing banners, and console startup greetings.",
    dependencies: [
      { from: 'Entrypoint', to: 'greetUser' },
      { from: 'greetUser', to: 'console.log' }
    ]
  };

  return (
    <div className="space-y-6 max-h-screen overflow-y-auto pb-12 pr-1">
      {/* Header */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-extrabold text-brand-textBright uppercase tracking-wide flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-brand-accentBlue" />
            Explain Code Workspace
          </h2>
          <p className="text-xs text-brand-textMuted mt-0.5">
            Step-by-step logic translation, algorithmic complexity, and call hierarchies.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-brand-panelLight border border-brand-border rounded-xl">
          <button
            onClick={() => setMode('technical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase ${
              mode === 'technical' 
                ? 'bg-gradient-neon text-white dark:text-brand-bg shadow-glow-blue' 
                : 'text-brand-textMuted hover:text-brand-textBright'
            }`}
          >
            Technical
          </button>
          <button
            onClick={() => setMode('beginner')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase flex items-center gap-1 ${
              mode === 'beginner' 
                ? 'bg-gradient-neon text-white dark:text-brand-bg shadow-glow-blue' 
                : 'text-brand-textMuted hover:text-brand-textBright'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            ELI5 Mode
          </button>
        </div>
      </div>

      {!latestRun && (
        <div className="p-4 border border-brand-accentBlue/20 bg-brand-accentBlue/[0.02] rounded-xl flex items-center gap-3 text-xs select-none">
          <BrainCircuit className="w-5 h-5 text-brand-accentBlue animate-pulse shrink-0" />
          <p className="text-brand-textMuted">
            <strong className="text-brand-textBright">Demo Mode Active:</strong> Paste and run review on your code in the <span className="text-brand-accentBlue font-bold">Code Reviewer</span> workspace to generate custom explanations here!
          </p>
        </div>
      )}

      {/* Main Grid split: Code & Translation card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Code Block */}
        <div className="glass-panel border border-brand-border rounded-xl p-5 flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-4 select-none">
            <span className="text-xs font-mono font-bold text-brand-textMuted">INSPECTED_CODE.{language === 'python' ? 'py' : 'js'}</span>
            <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-brand-panelLight border border-brand-border text-brand-accentBlue rounded uppercase">
              {language}
            </span>
          </div>
          
          <div className="flex-1 bg-brand-panelLight p-4 rounded-lg font-mono text-xs overflow-auto max-h-[350px] border border-brand-border/40 select-all leading-relaxed text-brand-textBright">
            <pre>{code}</pre>
          </div>
        </div>

        {/* Right Side: Translation Details */}
        <div className="space-y-6">
          
          {/* Main translation card */}
          <GlowCard glowColor={mode === 'beginner' ? 'purple' : 'blue'} hoverGlow={false} className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-3 select-none">
              <BrainCircuit className="w-4 h-4 text-brand-accentBlue" />
              {mode === 'beginner' ? 'Beginner Translation (Explain Like I\'m 5)' : 'Technical Architecture Overview'}
            </h4>
            
            <p className="text-xs leading-relaxed text-brand-textBright">
              {mode === 'beginner' ? explanation.beginner : explanation.technical}
            </p>
          </GlowCard>

          {/* Complexity Statistics */}
          <div className="grid grid-cols-2 gap-4 select-none">
            {/* Time Complexity */}
            <div className="p-4 bg-brand-panel border border-brand-border rounded-xl flex items-start gap-3">
              <div className="p-2 bg-brand-accentBlue/10 rounded-lg text-brand-accentBlue shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-brand-textMuted uppercase font-bold tracking-wider">Time Complexity</span>
                <p className="text-xs font-black text-brand-textBright font-mono">{explanation.timeComplexity}</p>
              </div>
            </div>

            {/* Space Complexity */}
            <div className="p-4 bg-brand-panel border border-brand-border rounded-xl flex items-start gap-3">
              <div className="p-2 bg-brand-accentPurple/10 rounded-lg text-brand-accentPurple shrink-0">
                <HardDrive className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-brand-textMuted uppercase font-bold tracking-wider">Space Complexity</span>
                <p className="text-xs font-black text-brand-textBright font-mono">{explanation.spaceComplexity}</p>
              </div>
            </div>
          </div>

          {/* Real World Use Cases */}
          <div className="p-4 bg-brand-panel border border-brand-border rounded-xl select-none">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-brand-accentPurple" />
              Real-World Applications
            </h4>
            <p className="text-xs text-brand-textBright leading-relaxed">{explanation.useCases}</p>
          </div>

        </div>

      </div>

      {/* Execution timelines flow visualizer */}
      <div className="glass-panel border border-brand-border rounded-xl p-5">
        <FlowVisualizer 
          steps={explanation.stepByStep} 
          dependencies={explanation.dependencies} 
        />
      </div>
    </div>
  );
}
