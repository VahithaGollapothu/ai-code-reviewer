import React from 'react';
import { motion } from 'framer-motion';
import { Play, ArrowRight, GitFork, Server, Box, Code } from 'lucide-react';

export default function FlowVisualizer({ steps = [], dependencies = [] }) {
  
  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="space-y-6 select-none">
      {/* 1. Execution Flow Timeline */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-4">
          <Play className="w-4 h-4 text-brand-accentBlue" />
          Step-by-Step Logic Flow
        </h4>

        {steps.length === 0 ? (
          <div className="p-6 border border-brand-border bg-brand-panelLight text-center rounded-xl text-xs text-brand-textMuted italic">
            Analyze code to visualize execution sequence.
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="relative border-l-2 border-brand-border/60 ml-3 pl-6 space-y-5"
          >
            {steps.map((step, idx) => (
              <motion.div 
                key={idx} 
                variants={itemVariants}
                className="relative group"
              >
                {/* Flow Dot Indicator */}
                <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-brand-panel border-2 border-brand-accentBlue flex items-center justify-center group-hover:border-brand-accentPink transition-colors">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-accentBlue group-hover:bg-brand-accentPink animate-ping" />
                </div>

                <div className="p-3 bg-brand-panelLight border border-brand-border rounded-lg hover:border-brand-accentBlue/40 transition-colors">
                  <div className="text-[10px] font-mono text-brand-accentBlue font-bold uppercase mb-1">
                    Step {idx + 1}
                  </div>
                  <p className="text-xs text-brand-textBright leading-relaxed">{step}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* 2. Function Dependency Mapping */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textMuted flex items-center gap-2 mb-4">
          <GitFork className="w-4 h-4 text-brand-accentPurple" />
          Call Stack Dependency Map
        </h4>

        {dependencies.length === 0 ? (
          <div className="p-6 border border-brand-border bg-brand-panelLight text-center rounded-xl text-xs text-brand-textMuted italic">
            Analyze code functions to render dependencies.
          </div>
        ) : (
          <div className="p-4 bg-brand-panelLight border border-brand-border rounded-xl">
            <div className="flex flex-wrap items-center justify-center gap-4 py-2 font-mono text-xs">
              {/* Process distinct nodes and map them */}
              {Array.from(new Set(dependencies.flatMap(d => [d.from, d.to]))).map((node, nIdx) => {
                // Determine icon
                const isEntry = node.toLowerCase() === 'entrypoint' || node.toLowerCase() === 'main' || nIdx === 0;
                
                return (
                  <React.Fragment key={node}>
                    {nIdx > 0 && (
                      <ArrowRight className="w-4 h-4 text-brand-textMuted animate-pulse" />
                    )}
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: nIdx * 0.1 }}
                      className={`px-3 py-2 border rounded-lg flex items-center gap-2 shadow-glow-card ${
                        isEntry 
                          ? 'bg-brand-accentBlue/5 border-brand-accentBlue/30 text-brand-accentBlue' 
                          : 'bg-brand-panel border-brand-border text-brand-textBright'
                      }`}
                    >
                      {isEntry ? (
                        <Server className="w-3.5 h-3.5" />
                      ) : (
                        <Code className="w-3.5 h-3.5 text-brand-accentPurple" />
                      )}
                      <span className="font-bold">{node}</span>
                    </motion.div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
