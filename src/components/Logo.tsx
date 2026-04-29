import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
  withText?: boolean;
  variant?: 'light' | 'dark' | 'white';
}

export default function Logo({ className, size = 40, withText = false, variant = 'dark' }: LogoProps) {
  const primaryColor = "#7B61FF";
  
  const colors = {
    dark: { text: "text-white", spark: "text-primary" },
    light: { text: "text-white", spark: "text-white" },
    white: { text: "text-slate-900", spark: "text-primary" }
  };

  const currentColor = colors[variant] || colors.dark;

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <motion.div 
        style={{ width: size, height: size }}
        className="relative bg-[#050A19] rounded-xl flex items-center justify-center overflow-hidden shadow-lg shadow-blue-500/20"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 12 }}
      >
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="w-4/5 h-4/5"
        >
          {/* Stylized "N" */}
          <motion.path
            d="M15 15V85 M15 15L55 85 M55 15V85"
            stroke="url(#blueGradient)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1 }}
          />

          {/* Financial Bars */}
          <motion.rect x="65" y="55" width="8" height="30" rx="4" fill="#00E676" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.5 }} style={{ originY: "100%" }} />
          <motion.rect x="78" y="40" width="8" height="45" rx="4" fill="#00E676" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.7 }} style={{ originY: "100%" }} />
          <motion.rect x="91" y="25" width="8" height="60" rx="4" fill="#00E676" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.9 }} style={{ originY: "100%" }} />

          {/* Swoosh */}
          <motion.path
            d="M5 90Q50 105 95 60"
            stroke="#00CCFF"
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.3 }}
          />

          <defs>
            <linearGradient id="blueGradient" x1="15" y1="15" x2="55" y2="85" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0066FF" />
              <stop offset="1" stopColor="#00CCFF" />
            </linearGradient>
          </defs>
        </svg>

        {/* Glow */}
        <div className="absolute inset-0 bg-blue-500/10" />
      </motion.div>

      {withText && (
        <div className="flex flex-col">
          <span className={cn(
            "text-2xl font-bold tracking-tight",
            currentColor.text
          )}>
            Nex<span className="text-blue-500">Fin</span>
          </span>
          <span className="text-[8px] text-slate-400 font-medium uppercase tracking-[0.2em]">
            Organize. Planeje. Conquiste.
          </span>
        </div>
      )}
    </div>
  );
}
