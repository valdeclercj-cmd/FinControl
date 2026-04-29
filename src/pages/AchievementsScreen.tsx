import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Trophy, Medal, Star, Target, Shield, Zap, Heart } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import { useAppTheme } from '../context/ThemeContext';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import BottomNav from '../components/BottomNav';
import { cn } from '../lib/utils';

interface Achievement {
  id: string;
  badgeId: string;
  unlockedAt: string;
}

const ALL_BADGES = [
  { id: 'saver_100', title: 'Economista Mirim', desc: 'Guardou seus primeiros R$ 100', icon: <Medal />, color: 'text-amber-500' },
  { id: 'saver_1000', title: 'Mestre da Reserva', desc: 'Atingiu R$ 1.000 no cofre', icon: <Trophy />, color: 'text-yellow-500' },
  { id: 'budget_king', title: 'Rei do Planejamento', desc: 'Criou 5 orçamentos mensais', icon: <Target />, color: 'text-blue-500' },
  { id: 'disciplined', title: 'Disciplina de Ferro', desc: 'Marcar 10 gastos fixos como pagos', icon: <Shield />, color: 'text-emerald-500' },
  { id: 'ai_user', title: 'Usuário Inteligente', desc: 'Conversou com a IA FinAI', icon: <Zap />, color: 'text-purple-500' },
  { id: 'active_week', title: 'Semana Ativa', desc: 'Entrou no app todos os dias da semana', icon: <Star />, color: 'text-rose-500' },
  { id: 'financial_health', title: 'Saúde em Dia', desc: 'Manteve gastos abaixo de 50% da receita', icon: <Heart />, color: 'text-teal-500' }
];

export default function AchievementsScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language } = useAppTheme();
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'achievements'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setUnlocked(snap.docs.map(doc => doc.data().badgeId));
    });
    return () => unsub();
  }, [user]);

  return (
    <div className="min-h-screen bg-bg pb-32 flex flex-col pt-safe font-sans">
      <header className="p-6 pt-12 flex items-center justify-between border-b border-gray-50 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 active:scale-95 transition-transform">
          <ArrowLeft size={24} className="text-text-sub" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter">{t('achievements.title')}</h1>
        <div className="w-10" />
      </header>

      <main className="px-6 pt-8 space-y-10">
        <section className="text-center space-y-4 py-8 bg-gradient-to-b from-primary/5 to-transparent rounded-[48px]">
           <div className="relative inline-block">
              <div className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl shadow-primary/30 relative z-10">
                 <Trophy size={40} />
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-dashed border-primary/20 rounded-full"
              />
           </div>
           <div>
              <h2 className="text-2xl font-black tracking-tight text-text-main">
                {unlocked.length} <span className="opacity-40">/ {ALL_BADGES.length}</span>
              </h2>
              <p className="text-[10px] font-black text-text-sub uppercase tracking-[3px] opacity-60">Conquistas Desbloqueadas</p>
           </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
           {ALL_BADGES.map((badge, i) => {
             const isUnlocked = unlocked.includes(badge.id);
             return (
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: i * 0.05 }}
                 key={badge.id}
                 className={cn(
                   "p-5 rounded-[32px] border transition-all duration-500 relative overflow-hidden group",
                   isUnlocked 
                    ? "bg-white border-primary/10 shadow-lg shadow-primary/5" 
                    : "bg-gray-50/50 border-gray-100 grayscale opacity-60"
                 )}
               >
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 duration-500",
                    isUnlocked ? "bg-primary/5 " + badge.color : "bg-gray-100 text-gray-400"
                  )}>
                     {React.cloneElement(badge.icon as React.ReactElement, { size: 24 })}
                  </div>
                  <h3 className="font-black text-xs text-text-main tracking-tight leading-tight mb-1">{badge.title}</h3>
                  <p className="text-[8px] font-bold text-text-sub opacity-50 uppercase tracking-widest leading-relaxed">{badge.desc}</p>
                  
                  {isUnlocked && (
                    <div className="absolute top-2 right-2">
                       <div className="w-5 h-5 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30">
                          <Star size={10} fill="currentColor" />
                       </div>
                    </div>
                  )}
               </motion.div>
             );
           })}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
