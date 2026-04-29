import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Fingerprint, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import Logo from './Logo';

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [status, setStatus] = useState<string>('idle');

  const handleUnlock = () => {
    setIsAuthenticating(true);
    setStatus('authenticating');
    // Simulate biometric delay
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onUnlock();
      }, 500);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#830AD1] text-white flex flex-col items-center justify-center p-8 pt-safe">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-12 text-center"
      >
        <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl relative">
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div 
                key="success"
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute inset-0 bg-emerald-500 rounded-full flex items-center justify-center"
              >
                <CheckCircle2 size={40} />
              </motion.div>
            ) : isAuthenticating ? (
              <motion.div 
                key="loading"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <motion.div key="lock">
                <Lock size={40} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <h2 className="text-3xl font-black tracking-tight mb-4">Acesso Seguro</h2>
        <p className="text-white/70 font-medium text-base">Toque no sensor para desbloquear</p>
      </motion.div>

      <div className="mt-8 flex flex-col items-center space-y-12 w-full max-w-xs">
         <motion.button 
           whileTap={{ scale: 0.9 }}
           onClick={handleUnlock}
           disabled={isAuthenticating}
           className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center border-2 border-white/20 shadow-2xl relative overflow-hidden group"
         >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-active:opacity-100 transition-opacity" />
            <Fingerprint size={56} className="text-white" />
         </motion.button>
         
         <div className="text-center opacity-40">
           <p className="text-[10px] font-black uppercase tracking-[3px]">NexFin Autenticação</p>
         </div>
      </div>
    </div>
  );
}

function NumpadButton({ label, onClick }: any) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="w-20 h-20 text-3xl font-black border-2 border-white/10 rounded-full flex items-center justify-center transition-all bg-white/5 hover:bg-white/10 active:border-white shadow-sm"
    >
      {label}
    </motion.button>
  );
}
