import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, Plus, Trash2, RefreshCw, X, ArrowLeft, 
  Calendar, CreditCard, Layers, CheckCircle2, Circle, Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from '../services/firebase';
import { 
  collection, query, where, onSnapshot, addDoc, 
  deleteDoc, doc, setDoc, updateDoc 
} from 'firebase/firestore';
import { formatCurrency, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';
import { useTranslation } from '../hooks/useTranslation';
import { useAppTheme } from '../context/ThemeContext';

interface FixedExpense {
  id: string;
  userId: string;
  description: string;
  amount: number;
  dueDate: number; // day of month 1-31
  totalMonths: number;
  paidMonths: number;
  category: string;
  status: 'active' | 'completed';
}

export default function FixedExpensesScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, currency } = useAppTheme();
  const [expenses, setExpenses] = useState<FixedExpense[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const user = auth.currentUser;

  // Form state
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('1');
  const [totalMonths, setTotalMonths] = useState('12');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'fixedExpenses'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FixedExpense)));
    });
    return () => unsub();
  }, [user]);

  const handleAdd = async () => {
    if (!user || !description || !amount) return;
    try {
      await addDoc(collection(db, 'fixedExpenses'), {
        userId: user.uid,
        description,
        amount: parseFloat(amount),
        dueDate: parseInt(dueDate),
        totalMonths: parseInt(totalMonths),
        paidMonths: 0,
        category: 'Fixo',
        status: 'active',
        createdAt: new Date().toISOString()
      });
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      console.error("Error adding fixed expense:", error);
    }
  };

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setDueDate('1');
    setTotalMonths('12');
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja excluir este gasto fixo?')) {
      await deleteDoc(doc(db, 'fixedExpenses', id));
    }
  };

  const handeMarkAsPaid = async (expense: FixedExpense) => {
    if (expense.paidMonths >= expense.totalMonths) return;
    
    try {
      // 1. Update fixed expense counter
      const nextPaid = expense.paidMonths + 1;
      const nextStatus = nextPaid === expense.totalMonths ? 'completed' : 'active';
      
      await updateDoc(doc(db, 'fixedExpenses', expense.id), {
        paidMonths: nextPaid,
        status: nextStatus
      });

      // 2. Log as a transaction for analytics
      await addDoc(collection(db, 'transactions'), {
        userId: user!.uid,
        amount: expense.amount,
        type: 'expense',
        description: `Parcela ${nextPaid}/${expense.totalMonths}: ${expense.description}`,
        category: 'Fixo',
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-bg pb-32 flex flex-col pt-safe font-sans">
      <header className="bg-bg/80 p-6 pt-12 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md border-b border-gray-50/50">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 active:scale-95 transition-transform">
          <ArrowLeft size={24} className="text-text-sub" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter">{t('fixed.title')}</h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="px-6 space-y-8 pt-6">
        <section className="space-y-4">
           {expenses.length === 0 ? (
             <div className="py-20 text-center bg-gray-50/50 rounded-[40px] border-2 border-dashed border-gray-100 p-8">
                <Layers className="mx-auto text-gray-200 mb-4" size={48} />
                <p className="text-xs font-black text-text-sub opacity-50 uppercase tracking-widest leading-loose">
                  Nenhum gasto fixo<br/>
                  <span className="text-[10px] normal-case opacity-40">Mantenha suas contas recorrentes sob controle aqui.</span>
                </p>
             </div>
           ) : (
             expenses.map((exp) => (
               <div key={exp.id} className="utility-card p-5 space-y-4">
                 <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-4">
                       <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
                          <Clock size={20} />
                       </div>
                       <div>
                          <h3 className="font-black text-sm text-text-main leading-tight">{exp.description}</h3>
                          <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-widest mt-0.5">Vence todo dia {exp.dueDate}</p>
                       </div>
                    </div>
                    <button onClick={() => handleDelete(exp.id)} className="text-rose-500/30 hover:text-rose-500 p-1">
                       <Trash2 size={16} />
                    </button>
                 </div>

                 <div className="flex justify-between items-end">
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-[2px]">{t('fixed.progress')}</p>
                       <p className="text-xs font-black text-text-main">
                          {exp.paidMonths} / {exp.totalMonths} <span className="text-[10px] opacity-40 font-bold uppercase ml-1">Parcelas</span>
                       </p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-[2px]">{t('fixed.value')}</p>
                       <p className="text-lg font-black text-text-main tracking-tighter">{formatCurrency(exp.amount, currency, language)}</p>
                    </div>
                 </div>

                 <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-700" 
                      style={{ width: `${(exp.paidMonths / exp.totalMonths) * 100}%` }} 
                    />
                 </div>

                 <button 
                   onClick={() => handeMarkAsPaid(exp)}
                   disabled={exp.paidMonths >= exp.totalMonths}
                   className={cn(
                     "w-full py-3 rounded-2xl flex items-center justify-center space-x-2 text-[10px] font-black uppercase tracking-widest transition-all",
                     exp.paidMonths >= exp.totalMonths 
                        ? "bg-emerald-50 text-emerald-500 opacity-100" 
                        : "bg-primary/5 text-primary active:scale-[0.98] hover:bg-primary/10"
                   )}
                 >
                    {exp.paidMonths >= exp.totalMonths ? (
                       <>
                         <CheckCircle2 size={14} />
                         <span>{t('fixed.paid')}</span>
                       </>
                    ) : (
                       <span>{t('fixed.markPaid')}</span>
                    )}
                 </button>
               </div>
             ))
           )}
        </section>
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
                  <h2 className="text-2xl font-black tracking-tight text-text-main">Novo Gasto Fixo</h2>
                  <button onClick={() => setShowAddModal(false)} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full"><X size={20} /></button>
               </div>

               <div className="space-y-6">
                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Título do Gasto</p>
                     <input 
                       type="text" 
                       value={description} 
                       onChange={e => setDescription(e.target.value)}
                       placeholder="Ex: Aluguel, Internet, Netflix" 
                       className="w-full h-14 bg-gray-50 rounded-2xl px-6 font-bold outline-none border border-transparent focus:border-primary/20"
                     />
                  </div>

                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Valor da Parcela</p>
                     <div className="relative">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-xs">R$</span>
                        <input 
                          type="number" 
                          value={amount} 
                          onChange={e => setAmount(e.target.value)}
                          placeholder="0.00" 
                          className="w-full h-14 bg-gray-50 rounded-2xl pl-12 pr-6 font-black text-xl outline-none border border-transparent focus:border-primary/20"
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Dia do Vencimento</p>
                        <input 
                          type="number" 
                          min="1" max="31"
                          value={dueDate} 
                          onChange={e => setDueDate(e.target.value)}
                          className="w-full h-14 bg-gray-50 rounded-2xl px-6 font-bold outline-none border border-transparent focus:border-primary/20"
                        />
                     </div>
                     <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Total de Parcelas</p>
                        <input 
                          type="number" 
                          value={totalMonths} 
                          onChange={e => setTotalMonths(e.target.value)}
                          className="w-full h-14 bg-gray-50 rounded-2xl px-6 font-bold outline-none border border-transparent focus:border-primary/20"
                        />
                     </div>
                  </div>

                  <button 
                    onClick={handleAdd}
                    className="w-full py-5 bg-primary text-white rounded-[24px] font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 mt-4 active:scale-[0.98] transition-all"
                  >
                    Adicionar Gasto Fixo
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
