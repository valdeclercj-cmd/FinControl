import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, Plus, Trash2, RefreshCw, X, ArrowLeft, 
  Coins, TrendingUp, Landmark, ShieldCheck, Wallet, ArrowRight,
  TrendingDown, Info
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

interface Vault {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: string; // ex: 'Reserva', 'Viagem', 'Carro'
}

export default function VaultScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, currency } = useAppTheme();
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState<Vault | null>(null);
  const user = auth.currentUser;

  // Form state
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [depositAmount, setDepositAmount] = useState('');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'vaults'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      setVaults(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vault)));
    });
    return () => unsub();
  }, [user]);

  const handleAdd = async () => {
    if (!user || !name || !targetAmount) return;
    try {
      await addDoc(collection(db, 'vaults'), {
        userId: user.uid,
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: 0,
        category: 'Reserva',
        createdAt: new Date().toISOString()
      });
      setShowAddModal(false);
      setName('');
      setTargetAmount('');
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeposit = async () => {
    if (!user || !showDepositModal || !depositAmount) return;
    try {
      const amount = parseFloat(depositAmount);
      await updateDoc(doc(db, 'vaults', showDepositModal.id), {
        currentAmount: showDepositModal.currentAmount + amount
      });
      
      // Log as special transaction
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        amount,
        type: 'expense', // It's "gone" from main balance to vault
        description: `Depósito no Cofre: ${showDepositModal.name}`,
        category: 'Cofre',
        timestamp: new Date().toISOString()
      });

      setShowDepositModal(null);
      setDepositAmount('');
    } catch (error) {
      console.error(error);
    }
  };

  const totalVaultBalance = vaults.reduce((acc, v) => acc + v.currentAmount, 0);

  return (
    <div className="min-h-screen bg-bg pb-32 flex flex-col pt-safe">
      <header className="bg-bg/80 p-6 pt-12 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md border-b border-gray-50/50">
        <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 active:scale-95 transition-transform">
          <ArrowLeft size={24} className="text-text-sub" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter">{t('vault.title')}</h1>
        <button 
          onClick={() => setShowAddModal(true)}
          className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center active:scale-95 transition-all"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="px-6 space-y-8 pt-6">
        {/* Summary Card */}
        <section className="bg-primary p-8 rounded-[40px] text-white shadow-xl shadow-primary/20 relative overflow-hidden">
           <div className="relative z-10 space-y-1">
              <p className="text-[10px] font-black uppercase tracking-[3px] opacity-60">{t('vault.total')}</p>
              <h2 className="text-4xl font-black tracking-tighter italic">{formatCurrency(totalVaultBalance, currency, language)}</h2>
              <div className="pt-4 flex items-center space-x-2">
                 <ShieldCheck size={14} className="text-emerald-400" />
                 <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{t('vault.safe')}</span>
              </div>
           </div>
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
           <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/20 rounded-full blur-2xl -ml-12 -mb-12" />
        </section>

        <section className="space-y-4">
           <div className="flex justify-between items-center px-2">
              <h3 className="text-[10px] font-black uppercase tracking-[2px] text-text-sub opacity-50">{t('vault.goals')}</h3>
           </div>

           {vaults.length === 0 ? (
             <div className="py-20 text-center bg-gray-50/50 rounded-[40px] border-2 border-dashed border-gray-100 p-8">
                <Wallet className="mx-auto text-gray-200 mb-4" size={48} />
                <p className="text-xs font-black text-text-sub opacity-50 uppercase tracking-widest leading-loose">
                  Cofre Vazio<br/>
                  <span className="text-[10px] normal-case opacity-40">Comece a guardar hoje mesmo para seus sonhos.</span>
                </p>
             </div>
           ) : (
             vaults.map((vault) => {
               const percentage = Math.min(100, (vault.currentAmount / vault.targetAmount) * 100);
               return (
                 <div key={vault.id} className="utility-card p-6 space-y-6">
                    <div className="flex justify-between items-start">
                       <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-primary shadow-sm">
                             <Landmark size={20} />
                          </div>
                          <div>
                             <h4 className="font-black text-sm text-text-main leading-tight">{vault.name}</h4>
                             <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-widest mt-0.5">{language === 'en' ? 'Goal' : 'Meta'}: {formatCurrency(vault.targetAmount, currency, language)}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-black text-primary">{formatCurrency(vault.currentAmount, currency, language)}</p>
                          <p className="text-[9px] font-black text-text-sub opacity-40 uppercase">{percentage.toFixed(0)}%{language === 'en' ? ' Achieved' : ' Alcançado'}</p>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="h-4 w-full bg-gray-50 rounded-full overflow-hidden p-1">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            className="h-full bg-primary rounded-full"
                          />
                       </div>
                    </div>

                    <div className="flex space-x-3 pt-2">
                       <button 
                         onClick={() => setShowDepositModal(vault)}
                         className="flex-1 h-12 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] active:scale-95 shadow-lg shadow-primary/10 transition-all"
                       >
                          {t('vault.deposit')}
                       </button>
                       <button 
                         onClick={() => {
                           if(confirm('Deseja retirar o valor do cofre para sua conta principal?')) {
                             // Withdrawal logic here...
                           }
                         }}
                         className="w-12 h-12 bg-gray-50 text-text-sub rounded-2xl flex items-center justify-center active:scale-95 transition-all"
                       >
                          <ArrowRight size={18} />
                       </button>
                    </div>
                 </div>
               );
             })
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
                  <h2 className="text-2xl font-black tracking-tight text-text-main">Novo Objetivo</h2>
                  <button onClick={() => setShowAddModal(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
               </div>

               <div className="space-y-6">
                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">O que você está guardando?</p>
                     <input 
                       type="text" 
                       value={name} 
                       onChange={e => setName(e.target.value)}
                       placeholder="Ex: Reserva Emergencial, Mac Pro" 
                       className="w-full h-14 bg-gray-50 rounded-2xl px-6 font-bold outline-none border border-transparent focus:border-primary/20"
                     />
                  </div>

                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Qual a meta de valor?</p>
                     <div className="relative">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-xs">
                          {currency?.split(' ')[1] || 'R$'}
                        </span>
                        <input 
                          type="number" 
                          value={targetAmount} 
                          onChange={e => setTargetAmount(e.target.value)}
                          placeholder="0.00" 
                          className="w-full h-14 bg-gray-50 rounded-2xl pl-12 pr-6 font-black text-xl outline-none"
                        />
                     </div>
                  </div>

                  <button 
                    onClick={handleAdd}
                    className="w-full h-16 bg-primary text-white rounded-[24px] font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 mt-4 active:scale-95 transition-all"
                  >
                    Criar Cofre
                  </button>
               </div>
            </motion.div>
          </>
        )}

        {showDepositModal && (
          <>
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setShowDepositModal(null)}
               className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
            />
            <motion.div 
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[40px] z-[110] p-10 pb-16 shadow-2xl"
            >
               <div className="flex justify-between items-center mb-8">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black tracking-tight text-text-main">Depositar</h2>
                    <p className="text-[10px] font-bold text-text-sub uppercase tracking-widest opacity-40">Para: {showDepositModal.name}</p>
                  </div>
                  <button onClick={() => setShowDepositModal(null)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
               </div>

               <div className="space-y-8">
                  <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-text-sub opacity-50 ml-2">Quanto deseja guardar agora?</p>
                     <div className="relative group">
                        <span className="absolute left-8 top-1/2 -translate-y-1/2 font-black text-2xl opacity-20 group-focus-within:opacity-100 transition-opacity">R$</span>
                        <input 
                          type="number" 
                          autoFocus
                          value={depositAmount} 
                          onChange={e => setDepositAmount(e.target.value)}
                          placeholder="0.00" 
                          className="w-full h-24 bg-gray-50 rounded-[32px] pl-20 pr-8 font-black text-4xl outline-none"
                        />
                     </div>
                  </div>

                  <div className="bg-emerald-50 p-4 rounded-2xl flex items-center space-x-3 text-emerald-600">
                    <Info size={16} />
                    <p className="text-[10px] font-bold uppercase tracking-widest">Este valor será deduzido do seu saldo principal.</p>
                  </div>

                  <button 
                    onClick={handleDeposit}
                    className="w-full h-16 bg-primary text-white rounded-[24px] font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 active:scale-95 transition-all"
                  >
                    Confirmar Depósito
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
