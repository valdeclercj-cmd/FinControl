import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Plus, X, PieChart, Target, 
  ChevronRight, AlertCircle, CheckCircle2, TrendingUp, Trash2
} from 'lucide-react';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { useTranslation } from '../hooks/useTranslation';
import { useAppTheme } from '../context/ThemeContext';
import { formatCurrency, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';

interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  userId: string;
}

export default function BudgetsScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, currency } = useAppTheme();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // Form state
  const [category, setCategory] = useState('Alimentação');
  const [limit, setLimit] = useState('');

  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'spendingGoals'), where('userId', '==', user.uid));
    const unsubBudgets = onSnapshot(q, (snap) => {
      setBudgets(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Budget)));
    });

    const qt = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    const unsubTransactions = onSnapshot(qt, (snap) => {
      setTransactions(snap.docs.map(doc => doc.data()));
    });

    return () => {
      unsubBudgets();
      unsubTransactions();
    };
  }, [user]);

  // Sync budgets with actual spending automatically
  useEffect(() => {
    if (budgets.length === 0 || transactions.length === 0) return;

    budgets.forEach(async (budget) => {
      const currentSpent = transactions
        .filter(t => t.category === budget.category && t.type === 'expense')
        .reduce((acc, curr) => acc + curr.amount, 0);
      
      if (currentSpent !== budget.spent) {
        await updateDoc(doc(db, 'spendingGoals', budget.id), { spent: currentSpent });
      }
    });
  }, [transactions]);

  const handleAdd = async () => {
    if (!user || !limit) return;
    try {
      await addDoc(collection(db, 'spendingGoals'), {
        userId: user.uid,
        category,
        limit: parseFloat(limit),
        spent: 0,
        createdAt: new Date().toISOString()
      });
      setShowAddModal(false);
      setLimit('');
    } catch (e) {
      console.error(e);
    }
  };

  const categories = [
    'Alimentação', 'Transporte', 'Lazer', 'Saúde', 
    'Educação', 'Shopping', 'Moradia', 'Outros'
  ];

  return (
    <div className="min-h-screen bg-bg pb-32 flex flex-col pt-safe font-sans">
      <header className="bg-white/80 p-6 pt-12 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md border-b border-gray-50">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 active:scale-95 transition-transform">
          <ArrowLeft size={24} className="text-text-sub" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter">{t('budgets.title')}</h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="px-6 space-y-8 pt-6">
        <section className="bg-primary p-8 rounded-[40px] text-white overflow-hidden relative shadow-2xl shadow-primary/20">
           <div className="relative z-10 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[3px] opacity-60">Total Gerenciado</p>
              <h2 className="text-4xl font-black tracking-tighter">{formatCurrency(budgets.reduce((acc, b) => acc + b.limit, 0), currency, language)}</h2>
              <div className="flex items-center space-x-2 pt-2">
                 <Target size={14} className="text-accent" />
                 <span className="text-[9px] font-bold uppercase tracking-widest">{budgets.length} Limites Ativos</span>
              </div>
           </div>
           <PieChart className="absolute -right-6 -bottom-6 w-40 h-40 opacity-10 rotate-12" />
        </section>

        <div className="space-y-4">
           {budgets.length === 0 ? (
             <div className="py-20 text-center bg-white rounded-[40px] border border-gray-100 p-8 shadow-sm">
                <Target className="mx-auto text-gray-100 mb-4" size={48} />
                <p className="text-xs font-black text-text-sub opacity-50 uppercase tracking-widest leading-loose">
                  Nenhum orçamento<br/>
                  <span className="text-[10px] normal-case opacity-40">Defina limites para gastar com inteligência.</span>
                </p>
             </div>
           ) : (
             budgets.map((budget) => {
               const percentage = Math.min(100, (budget.spent / budget.limit) * 100);
               const isExceeded = budget.spent > budget.limit;

               return (
                 <motion.div 
                   layout 
                   key={budget.id} 
                   className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm space-y-4"
                 >
                    <div className="flex justify-between items-start">
                       <div className="flex items-center space-x-4">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                            isExceeded ? "bg-rose-50 text-rose-500" : "bg-gray-50 text-text-sub"
                          )}>
                             {isExceeded ? <AlertCircle size={20} /> : <TrendingUp size={20} />}
                          </div>
                          <div>
                             <h4 className="font-black text-sm text-text-main leading-tight">{budget.category}</h4>
                             <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-widest mt-0.5">
                               {t('budgets.limit')}: {formatCurrency(budget.limit, currency, language)}
                             </p>
                          </div>
                       </div>
                       <button onClick={() => deleteDoc(doc(db, 'spendingGoals', budget.id))} className="p-2 opacity-20 hover:opacity-100 transition-opacity">
                         <Trash2 size={16} className="text-rose-500" />
                       </button>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                          <span className={cn(isExceeded ? "text-rose-500" : "text-text-sub opacity-40")}>
                            {formatCurrency(budget.spent, currency, language)}
                          </span>
                          <span className="text-text-sub opacity-40">
                             {formatCurrency(Math.max(0, budget.limit - budget.spent), currency, language)} {t('budgets.remaining')}
                          </span>
                       </div>
                       <div className="h-3 w-full bg-gray-50 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            className={cn(
                              "h-full rounded-full transition-colors duration-500",
                              percentage > 90 ? "bg-rose-500" : percentage > 70 ? "bg-amber-500" : "bg-primary"
                            )}
                          />
                       </div>
                    </div>
                 </motion.div>
               );
             })
           )}
        </div>
      </main>

      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setShowAddModal(false)}
               className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
            />
            <motion.div 
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[40px] z-[110] p-10 pb-16 shadow-2xl"
            >
               <div className="flex justify-between items-center mb-10">
                  <h2 className="text-2xl font-black tracking-tight text-text-main">{t('budgets.add')}</h2>
                  <button onClick={() => setShowAddModal(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
               </div>

               <div className="space-y-6">
                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Categoria</p>
                     <div className="grid grid-cols-4 gap-2">
                        {categories.map(cat => (
                          <button 
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={cn(
                              "py-3 rounded-xl text-[10px] font-black transition-all",
                              category === cat ? "bg-primary text-white" : "bg-gray-50 text-text-sub"
                            )}
                          >
                             {cat}
                          </button>
                        ))}
                     </div>
                  </div>

                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Limite do Mês</p>
                     <div className="relative">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-xs">{currency?.split(' ')[1] || 'R$'}</span>
                        <input 
                          type="number" 
                          value={limit} 
                          onChange={e => setLimit(e.target.value)}
                          placeholder="0.00" 
                          className="w-full h-14 bg-gray-50 rounded-2xl pl-12 pr-6 font-black text-xl outline-none"
                        />
                     </div>
                  </div>

                  <button 
                    onClick={handleAdd}
                    className="w-full h-16 bg-primary text-white rounded-[24px] font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 mt-4 active:scale-95 transition-all"
                  >
                    Confirmar Limite
                  </button>
               </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
