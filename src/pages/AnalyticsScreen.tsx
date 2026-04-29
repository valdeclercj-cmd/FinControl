import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, BarChart3, PieChart as PieChartIcon, 
  TrendingUp, TrendingDown, ArrowUpRight, Sparkles,
  ShoppingBag, Utensils, Plane, Tv, Heart, Briefcase, Plus, X,
  CalendarRange, Target, Edit2, LayoutGrid, CheckCircle2, Landmark
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';
import { formatCurrency, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, getDocs } from 'firebase/firestore';

interface FixedExpense {
  amount: number;
  paidMonths: number;
  totalMonths: number;
  status: string;
}

interface Vault {
  currentAmount: number;
}

interface SpendingGoal {
  id: string;
  category: string;
  limit: number;
}

interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: 'income' | 'expense' | 'transfer';
  timestamp: any;
}

const CATEGORIES = [
  { id: 'Shop', label: 'Compras', color: '#8B5CF6', icon: <ShoppingBag /> },
  { id: 'Restaurants', label: 'Restaurante', color: '#10B981', icon: <Utensils /> },
  { id: 'Media', label: 'Mídia', color: '#6366F1', icon: <Tv /> },
  { id: 'Health', label: 'Saúde', color: '#EC4899', icon: <Heart /> },
];

export default function AnalyticsScreen() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<SpendingGoal[]>([]);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<{ category: string, limit: string } | null>(null);
  const [activeDay, setActiveDay] = useState(3); // Quinta-feira

  const user = auth.currentUser;
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

  useEffect(() => {
    if (!user) return;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const transactionsQuery = query(
      collection(db, 'transactions'), 
      where('userId', '==', user.uid),
      where('type', '==', 'expense')
    );

    const unsubTransactions = onSnapshot(transactionsQuery, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(list.filter(t => {
        const d = t.timestamp?.toDate() || new Date();
        return d >= startOfMonth;
      }));
    });

    const goalsQuery = query(collection(db, 'spendingGoals'), where('userId', '==', user.uid));
    const unsubGoals = onSnapshot(goalsQuery, (snapshot) => {
      setGoals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SpendingGoal)));
    });

    return () => {
      unsubTransactions();
      unsubGoals();
    };
  }, [user]);

  const [vaults, setVaults] = useState<Vault[]>([]);
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);

  useEffect(() => {
    if (!user) return;

    const vQuery = query(collection(db, 'vaults'), where('userId', '==', user.uid));
    const unsubVaults = onSnapshot(vQuery, (snap) => {
      setVaults(snap.docs.map(d => d.data() as Vault));
    });

    const fQuery = query(collection(db, 'fixedExpenses'), where('userId', '==', user.uid));
    const unsubFixed = onSnapshot(fQuery, (snap) => {
      setFixedExpenses(snap.docs.map(d => d.data() as FixedExpense));
    });

    return () => {
      unsubVaults();
      unsubFixed();
    };
  }, [user]);

  const totalVault = useMemo(() => vaults.reduce((acc, v) => acc + v.currentAmount, 0), [vaults]);
  const totalFixedCommitment = useMemo(() => fixedExpenses.reduce((acc, e) => acc + (e.amount * (e.totalMonths - e.paidMonths)), 0), [fixedExpenses]);

  const categorySpending = useMemo(() => {
    const spending: Record<string, number> = {};
    transactions.forEach(t => {
      spending[t.category] = (spending[t.category] || 0) + t.amount;
    });
    return spending;
  }, [transactions]);

  const totalSpent = useMemo(() => transactions.reduce((acc, t) => acc + t.amount, 0), [transactions]);

  // Data for the 3 small gauges
  const topGauges = [
    { label: 'Lucro', value: 50, color: '#7B61FF' },
    { label: 'Renda', value: 25, color: '#7B61FF' },
    { label: 'Gasto', value: 75, color: '#7B61FF' },
  ];

  // Data for the large gauge
  const gaugeData = [
    { value: 60, color: '#7B61FF' },
    { value: 25, color: '#A78BFA' },
    { value: 15, color: '#10B981' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32 flex flex-col pt-safe font-sans">
      <header className="px-8 pt-10 pb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-soft-sm text-text-sub active:scale-95 transition-all">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => setShowGoalModal(true)} className="bg-primary px-4 py-2 rounded-xl text-white text-xs font-bold shadow-soft-primary active:scale-95 transition-all">
          Desejos
        </button>
      </header>

      <main className="px-8 space-y-8">
        {/* Top Analytics Card */}
        <section className="bg-white rounded-[40px] p-8 shadow-soft-lg space-y-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-black text-text-main tracking-tight">Análise</h1>
              <p className="text-[10px] font-bold text-text-sub opacity-50 uppercase tracking-widest">Resumo Semanal</p>
            </div>
            <button className="bg-[#7B61FF] px-4 py-2 rounded-full text-white text-[10px] font-bold uppercase tracking-widest">
              Todas Tarefas
            </button>
          </div>

          <div className="flex justify-between items-center py-4">
             {topGauges.map((gauge, idx) => (
               <div key={idx} className="flex flex-col items-center space-y-2">
                 <div className="w-16 h-16 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[{ value: gauge.value }, { value: 100 - gauge.value }]}
                          cx="50%" cy="50%" innerRadius="70%" outerRadius="90%"
                          startAngle={90} endAngle={-270} dataKey="value" stroke="none"
                        >
                          <Cell fill={gauge.color} />
                          <Cell fill="#F1F5F9" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center">
                       <LayoutGrid size={12} className="text-gray-300" />
                    </div>
                 </div>
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-text-sub opacity-50 uppercase">{gauge.label}</p>
                    <p className="text-sm font-black text-text-main">{gauge.value}%</p>
                 </div>
               </div>
             ))}
          </div>

          {/* Day Picker */}
          <div className="flex justify-between items-center bg-gray-50/50 p-1.5 rounded-2xl">
             {days.map((day, idx) => (
               <button 
                key={day}
                onClick={() => setActiveDay(idx)}
                className={cn(
                  "flex-1 py-3 px-1 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                  activeDay === idx ? "bg-primary text-white shadow-lg shadow-primary/30" : "text-text-sub opacity-50"
                )}
               >
                 {day}
               </button>
             ))}
          </div>
        </section>

        {/* Bottom Analytics Card */}
        <section className="bg-white rounded-[40px] p-8 shadow-soft-lg space-y-8">
           <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-black text-text-main tracking-tight">Análise</h1>
                <p className="text-[10px] font-bold text-text-sub opacity-50 uppercase tracking-widest">Maio 2026</p>
              </div>
              <div className="flex space-x-2">
                 <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Bruto</span>
                 <span className="text-[10px] font-bold text-text-sub opacity-50 uppercase tracking-widest">Mês</span>
              </div>
           </div>

           <div className="flex flex-col md:flex-row items-center md:items-start justify-between space-y-8 md:space-y-0">
              <div className="w-56 h-56 relative">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                       <Pie
                          data={gaugeData}
                          cx="50%" cy="50%" innerRadius="70%" outerRadius="100%"
                          startAngle={180} endAngle={-180} paddingAngle={0}
                          dataKey="value" stroke="none"
                       >
                          {gaugeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                       </Pie>
                    </PieChart>
                 </ResponsiveContainer>
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <p className="text-4xl font-black text-text-main tracking-tighter">900</p>
                    <p className="text-[10px] font-bold text-text-sub opacity-50 uppercase tracking-widest">Fevereiro</p>
                 </div>
              </div>

              <div className="flex-1 w-full space-y-4">
                 <p className="text-[10px] font-bold text-text-sub opacity-80 uppercase tracking-widest ml-1">Estatísticas Ativas</p>
                 <div className="space-y-3">
                    <ActiveStat icon={<ShoppingBag size={14} />} label="No Mês" value={formatCurrency(totalSpent)} color="#7B61FF" />
                    <ActiveStat icon={<Landmark size={14} />} label="No Cofre" value={formatCurrency(totalVault)} color="#10B981" />
                    <ActiveStat icon={<CalendarRange size={14} />} label="Comprometido" value={formatCurrency(totalFixedCommitment)} color="#A78BFA" />
                 </div>
              </div>
           </div>
        </section>

        {/* Original Spending Goals List (Translated) */}
        <section className="space-y-6 pt-4">
           <h2 className="text-xl font-bold tracking-tight text-text-main px-1">Metas de Gastos</h2>
           <div className="space-y-8">
              {CATEGORIES.map((cat) => {
                const spent = categorySpending[cat.id] || 0;
                const goal = goals.find(g => g.category === cat.id);
                const limit = goal?.limit || 0;
                const percentage = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
                const isOver = limit > 0 && spent > limit;

                return (
                  <div key={cat.id} className="space-y-4">
                    <div className="flex justify-between items-center group">
                       <div className="flex items-center space-x-4">
                          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110")} style={{ backgroundColor: cat.color }}>
                             {React.cloneElement(cat.icon as React.ReactElement, { size: 20 })}
                          </div>
                          <div className="space-y-1">
                            <span className="text-sm font-black text-text-main uppercase tracking-widest leading-none">{cat.label}</span>
                            <p className="text-[10px] font-bold text-text-sub uppercase tracking-widest opacity-60">
                              {limit > 0 ? `Meta: ${formatCurrency(limit)}` : 'Sem meta'}
                            </p>
                          </div>
                       </div>
                       <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <p className="text-sm font-black text-text-main">{formatCurrency(spent)}</p>
                            {limit > 0 && (
                                <p className={cn("text-[9px] font-bold uppercase tracking-widest", isOver ? "text-rose-500" : "text-emerald-500")}>
                                    {isOver ? `${formatCurrency(spent - limit)} acima` : `${formatCurrency(limit - spent)} restante`}
                                </p>
                            )}
                        </div>
                        <button 
                          onClick={() => {
                            setEditingGoal({ category: cat.id, limit: limit.toString() });
                            setShowGoalModal(true);
                          }}
                          className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md text-text-sub hover:text-primary transition-colors"
                        >
                            <Edit2 size={12} />
                        </button>
                       </div>
                    </div>
                    <div className="h-4 w-full bg-white rounded-full overflow-hidden shadow-card p-1">
                       <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${limit > 0 ? percentage : 0}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className={cn("h-full rounded-full transition-colors duration-500")} 
                          style={{ backgroundColor: isOver ? '#F43F5E' : cat.color }}
                       />
                    </div>
                  </div>
                );
              })}
           </div>
        </section>
      </main>

      <AnimatePresence>
        {showGoalModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              onClick={() => { setShowGoalModal(false); setEditingGoal(null); }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} 
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[40px] p-10 pb-16 z-[110] shadow-2xl"
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-bold tracking-tight">Definir Meta</h2>
                <button onClick={() => { setShowGoalModal(false); setEditingGoal(null); }} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
              </div>
              
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => setEditingGoal(prev => ({ category: cat.id, limit: prev?.limit || '' }))}
                      className={cn(
                        "p-4 rounded-[24px] border-2 flex flex-col items-center space-y-2 transition-all",
                        editingGoal?.category === cat.id 
                          ? "border-primary bg-primary/5 text-primary shadow-lg" 
                          : "border-gray-50 bg-gray-100/50 text-text-sub"
                      )}
                    >
                      {React.cloneElement(cat.icon as React.ReactElement, { size: 24 })}
                      <span className="text-[10px] font-bold uppercase tracking-widest">{cat.label}</span>
                    </button>
                  ))}
                </div>

                {editingGoal?.category && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-text-sub uppercase tracking-widest ml-2">Limite Mensal</label>
                       <input 
                        type="number" 
                        value={editingGoal.limit} 
                        onChange={e => setEditingGoal(prev => prev ? { ...prev, limit: e.target.value } : null)}
                        placeholder="0.00" 
                        className="w-full h-16 bg-gray-100 rounded-3xl px-8 font-black text-2xl outline-none neumorphic-inset" 
                       />
                    </div>
                    <button 
                      onClick={async () => {
                        if (!user || !editingGoal) return;
                        const existingGoal = goals.find(g => g.category === editingGoal.category);
                        const limit = parseFloat(editingGoal.limit);
                        if (existingGoal) {
                          await updateDoc(doc(db, 'spendingGoals', existingGoal.id), { limit });
                        } else {
                          await addDoc(collection(db, 'spendingGoals'), {
                            userId: user.uid,
                            category: editingGoal.category,
                            limit,
                            period: 'monthly'
                          });
                        }
                        setShowGoalModal(false);
                      }}
                      className="w-full bg-primary text-white py-6 rounded-[30px] font-bold text-sm uppercase tracking-widest shadow-xl shadow-primary/20"
                    >
                      Salvar Meta
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}

function ActiveStat({ icon, label, value, color }: any) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white shadow-soft-sm border border-gray-50 items-center">
       <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: color }}>
             {icon}
          </div>
          <span className="text-xs font-bold text-text-sub opacity-70 uppercase tracking-widest">{label}</span>
       </div>
       <span className="text-sm font-black text-text-main">{value}</span>
    </div>
  );
}


