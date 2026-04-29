import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Plus, Play, Music, Tv2, 
  Gamepad2, Newspaper, MoreHorizontal, Trash2, Zap
} from 'lucide-react';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { useTranslation } from '../hooks/useTranslation';
import { useAppTheme } from '../context/ThemeContext';
import { formatCurrency, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';

interface Subscription {
  id: string;
  description: string;
  amount: number;
  dueDate: number;
}

export default function SubscriptionsScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, currency } = useAppTheme();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    // We reuse fixedExpenses with category 'Assinatura'
    const q = query(
      collection(db, 'fixedExpenses'), 
      where('userId', '==', user.uid),
      where('category', '==', 'Assinatura')
    );
    const unsub = onSnapshot(q, (snap) => {
      setSubs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subscription)));
    });
    return () => unsub();
  }, [user]);

  const totalMonthly = subs.reduce((acc, s) => acc + s.amount, 0);

  const getSubIcon = (name: string) => {
     const n = name.toLowerCase();
     if (n.includes('netflix') || n.includes('hbo') || n.includes('disney') || n.includes('tv')) return <Tv2 size={24} />;
     if (n.includes('spotify') || n.includes('music') || n.includes('deezer')) return <Music size={24} />;
     if (n.includes('xbox') || n.includes('ps') || n.includes('game')) return <Gamepad2 size={24} />;
     if (n.includes('adobe') || n.includes('app')) return <Play size={24} />;
     return <Newspaper size={24} />;
  };

  return (
    <div className="min-h-screen bg-bg pb-32 flex flex-col pt-safe font-sans">
      <header className="p-6 pt-12 flex items-center justify-between border-b border-gray-50 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 active:scale-95 transition-transform">
          <ArrowLeft size={24} className="text-text-sub" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter">{t('subscriptions.title')}</h1>
        <button onClick={() => navigate('/fixed')} className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
           <Plus size={20} />
        </button>
      </header>

      <main className="px-6 pt-8 space-y-8">
        <section className="bg-bg-dark p-8 rounded-[40px] text-white overflow-hidden relative shadow-xl">
           <div className="relative z-10 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[3px] opacity-60">{t('subscriptions.monthly')}</p>
              <h2 className="text-4xl font-black tracking-tighter">{formatCurrency(totalMonthly, currency, language)}</h2>
              <div className="pt-2 flex items-center space-x-2 text-[10px] font-bold uppercase opacity-50 tracking-widest">
                 <MoreHorizontal size={12} />
                 <span>{subs.length} Serviços Ativos</span>
              </div>
           </div>
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16" />
        </section>

        <section className="space-y-4">
           {subs.length === 0 ? (
             <div className="py-20 text-center bg-white rounded-[40px] border border-gray-100 p-8 shadow-sm">
                <Play className="mx-auto text-gray-100 mb-4" size={48} />
                <p className="text-xs font-black text-text-sub opacity-50 uppercase tracking-widest leading-loose">
                  Nenhuma assinatura<br/>
                  <span className="text-[10px] normal-case opacity-40">Organize seus streamings e apps recorrentes.</span>
                </p>
             </div>
           ) : (
             subs.map((sub) => (
                <div key={sub.id} className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex items-center justify-between group">
                   <div className="flex items-center space-x-5">
                      <div className="w-16 h-16 bg-gray-50 rounded-[24px] flex items-center justify-center text-text-main/20 group-hover:bg-primary/5 group-hover:text-primary transition-all duration-500">
                         {getSubIcon(sub.description)}
                      </div>
                      <div>
                         <h3 className="font-black text-sm text-text-main leading-tight">{sub.description}</h3>
                         <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-widest mt-1">Vence dia {sub.dueDate}</p>
                      </div>
                   </div>
                   <div className="text-right flex flex-col items-end">
                      <p className="font-black text-text-main text-sm">{formatCurrency(sub.amount, currency, language)}</p>
                      <button 
                        onClick={() => deleteDoc(doc(db, 'fixedExpenses', sub.id))}
                        className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity bg-rose-50 text-rose-500 p-1.5 rounded-lg"
                      >
                         <Trash2 size={14} />
                      </button>
                   </div>
                </div>
             ))
           )}
        </section>

        <div className="bg-amber-50 rounded-3xl p-6 border border-amber-100 flex items-start space-x-4">
           <div className="w-10 h-10 bg-amber-500 text-white rounded-xl flex-shrink-0 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Zap size={20} />
           </div>
           <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 opacity-60 mb-1">Dica FinAI</p>
              <p className="text-xs font-bold text-amber-900 leading-relaxed">
                {language === 'en' 
                  ? 'Subscriptions often represent 15% of monthly waste. Review carefully!' 
                  : 'Assinaturas costumam representar 15% dos desperdícios mensais. Revise com atenção!'}
              </p>
           </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
