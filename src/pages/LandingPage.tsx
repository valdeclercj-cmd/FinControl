import React from 'react';
import { motion } from 'motion/react';
import { Palette, BarChart3, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-text-main relative overflow-hidden flex flex-col pt-safe">
      {/* Abstract Background Shapes */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 0.2, scale: 1 }}
        transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
        className="absolute -top-20 -left-20 w-80 h-80 bg-primary/10 rounded-full blur-[100px]"
      />
      <motion.div 
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 0.1, x: 0 }}
        className="absolute bottom-20 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-[120px]"
      />

      <div className="flex-1 flex flex-col items-center justify-center px-8 z-10 text-center">
        <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           className="mb-8"
        >
          <h1 className="text-6xl font-black tracking-tighter mb-4 text-text-main leading-[0.9]">
            Nex<span className="text-primary italic">Fin</span>
          </h1>
          <p className="text-sm text-text-sub font-bold max-w-[280px] mx-auto leading-relaxed px-4 opacity-60">
            A inteligência artificial que você precisava para <span className="text-text-main underline decoration-primary/30 decoration-2 underline-offset-4">dominar suas finanças</span> de uma vez por todas.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-16">
          <FeatureItem icon={<Palette size={20} />} text="Temas dinâmicos e modernos" />
          <FeatureItem icon={<BarChart3 size={20} />} text="Análise detalhada por IA" />
          <FeatureItem icon={<ScanLine size={20} />} text="Scanner de boletos ultra-rápido" />
        </div>

        <Link
          to="/auth"
          className="bg-primary text-white py-6 rounded-[28px] font-black text-sm uppercase tracking-widest shadow-2xl shadow-primary/40 flex items-center space-x-3 w-full max-w-xs justify-center transition-all hover:bg-primary/90"
        >
          <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
             <div className="w-2.5 h-2.5 bg-primary rounded-full animate-ping" />
          </div>
          <span>Começar Agora</span>
        </Link>
      </div>

      <div className="p-8 text-center text-text-sub text-[9px] font-black uppercase tracking-[3px] opacity-30 mt-auto">
        © 2026 NexFin. Todos os direitos reservados.
      </div>
    </div>
  );
}

function FeatureItem({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      className="flex items-center space-x-4 bg-white/60 backdrop-blur-sm p-4 rounded-[22px] shadow-sm border border-gray-100/50"
    >
      <div className="bg-primary/10 p-2.5 rounded-xl text-primary">{icon}</div>
      <span className="text-sm font-bold text-text-main text-left tracking-tight">{text}</span>
    </motion.div>
  );
}
