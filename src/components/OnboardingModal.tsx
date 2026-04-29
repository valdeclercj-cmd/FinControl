import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, Shield, Palette, ArrowRight, X, 
  BarChart3, Camera, LayoutGrid, CheckCircle2 
} from 'lucide-react';

const STEPS = [
  {
    title: "Bem-vindo ao NexFin",
    desc: "Sua nova central financeira ultra-rápida. Vamos te mostrar como tirar o máximo proveito.",
    icon: <Zap className="text-amber-500" />,
    color: "bg-amber-500/10"
  },
  {
    title: "Scanner de Boletos",
    desc: "Não gaste tempo digitando códigos. Use nossa IA para ler boletos e faturas instantaneamente.",
    icon: <Camera className="text-sky-500" />,
    color: "bg-sky-500/10"
  },
  {
    title: "Temas Dinâmicos",
    desc: "O app é seu, o visual também. Escolha entre temas que mudam toda a experiência do app.",
    icon: <Palette className="text-purple-500" />,
    color: "bg-purple-500/10"
  },
  {
    title: "Privacidade Médica",
    desc: "Seus dados são protegidos por criptografia e você pode ativar o bloqueio por PIN a qualquer momento.",
    icon: <Shield className="text-emerald-500" />,
    color: "bg-emerald-500/10"
  }
];

export default function OnboardingModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [current, setCurrent] = useState(0);

  const next = () => {
    if (current < STEPS.length - 1) {
      setCurrent(current + 1);
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200]" 
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="fixed inset-x-8 top-[15%] bottom-[15%] bg-card rounded-[48px] z-[210] p-10 flex flex-col shadow-2xl border border-white/10"
          >
            <button onClick={onClose} className="absolute top-8 right-8 text-text-sub opacity-30"><X /></button>
            
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <motion.div 
                key={current}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`w-28 h-28 ${STEPS[current].color} rounded-[40px] flex items-center justify-center mb-10 shadow-lg`}
              >
                {React.cloneElement(STEPS[current].icon as React.ReactElement, { size: 48 })}
              </motion.div>

              <motion.h3 
                key={`t-${current}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-2xl font-black text-text-main mb-4 tracking-tight leading-none"
              >
                {STEPS[current].title}
              </motion.h3>

              <motion.p 
                key={`d-${current}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-sm font-bold text-text-sub opacity-70 leading-relaxed px-4"
              >
                {STEPS[current].desc}
              </motion.p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-center space-x-2">
                {STEPS.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-primary' : 'w-1.5 bg-gray-200'}`} />
                ))}
              </div>

              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={next}
                className="w-full bg-primary text-white py-5 rounded-[28px] font-black uppercase tracking-[3px] text-xs shadow-xl shadow-primary/20 flex items-center justify-center space-x-3"
              >
                <span>{current === STEPS.length - 1 ? 'Começar Agora' : 'Próximo Passo'}</span>
                {current === STEPS.length - 1 ? <CheckCircle2 size={18} /> : <ArrowRight size={18} />}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
