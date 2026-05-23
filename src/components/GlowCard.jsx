import { motion } from 'framer-motion';

export default function GlowCard({ 
  children, 
  className = '', 
  glowColor = 'blue', // 'blue' | 'purple' | 'pink' | 'green'
  hoverGlow = true,
  onClick
}) {
  const glowClasses = {
    blue: 'glow-card-blue hover:shadow-glow-blue',
    purple: 'glow-card-purple hover:shadow-glow-purple',
    pink: 'glow-card-pink hover:shadow-glow-pink',
    green: 'glow-card-green hover:shadow-[0_0_15px_rgba(22,163,74,0.15)] dark:hover:shadow-[0_0_15px_rgba(74,222,128,0.25)]'
  };

  const glowLightClasses = {
    blue: 'bg-brand-accentBlue/5',
    purple: 'bg-brand-accentPurple/5',
    pink: 'bg-brand-accentPink/5',
    green: 'bg-[rgba(22,163,74,0.03)] dark:bg-[rgba(74,222,128,0.05)]'
  };

  const activeGlow = glowClasses[glowColor] || glowClasses.blue;
  const activeLight = glowLightClasses[glowColor] || glowLightClasses.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={hoverGlow ? { y: -2, transition: { duration: 0.2 } } : {}}
      onClick={onClick}
      className={`glass-panel rounded-xl border p-5 relative overflow-hidden transition-all duration-300 ${
        hoverGlow ? activeGlow : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Background radial soft light */}
      <div className={`absolute -right-24 -top-24 w-48 h-48 rounded-full blur-[64px] pointer-events-none opacity-40 ${activeLight}`} />
      
      {/* Dynamic Border Glow */}
      <div className="absolute inset-0 w-full h-full bg-gradient-glass pointer-events-none opacity-50 z-0" />
      
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </motion.div>
  );
}
