import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Eye, EyeOff, ChevronRight, QrCode, ArrowUpCircle, 
  ArrowDownCircle, Banknote, Sparkles, CreditCard, 
  Palette, X, Plus, Zap, Cpu, CircuitBoard, Globe, ShieldCheck,
  TrendingDown, TrendingUp, AlertTriangle, CalendarRange,
  LayoutGrid, Activity, ShoppingBag, Utensils, Home, Car, Heart, 
  BookOpen, Coffee, Briefcase, Gift, Landmark, Receipt, Tag, Trash2,
  Trophy, Target
} from 'lucide-react';
import { 
  AreaChart, Area, ResponsiveContainer, XAxis, Tooltip
} from 'recharts';
import { auth, db } from '../services/firebase';
import { 
  doc, onSnapshot, query, collection, 
  where, addDoc, updateDoc, deleteDoc, orderBy
} from 'firebase/firestore';
import BottomNav from '../components/BottomNav';
import OnboardingModal from '../components/OnboardingModal';
import { formatCurrency, formatRelativeDate, cn } from '../lib/utils';
import { getFinancialInsights, suggestCategory, calculateFinancialScore } from '../services/aiService';
import { useAppTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { theme, setTheme, language, currency } = useAppTheme();
  const [showBalance, setShowBalance] = useState(true);
  const [isCardActive, setIsCardActive] = useState(true);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAddModal, setShowAddModal] = useState<null | 'income' | 'expense' | 'account'>(null);
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Outros');
  const [accountName, setAccountName] = useState('');
  const [userData, setUserData] = useState<any>(null);

  const user = auth.currentUser;

  const handleDescriptionChange = async (val: string) => {
    setDescription(val);
    if (val.trim().length > 3) {
      const suggested = await suggestCategory(val);
      if (suggested && suggested !== 'Outros') setCategory(suggested);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    // Check if first time
    const isFirstTime = localStorage.getItem(`first-time-${user.uid}`) !== 'false';
    if (isFirstTime) {
      setShowOnboarding(true);
      localStorage.setItem(`first-time-${user.uid}`, 'false');
    }

    const unsubUser = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      setUserData(doc.data());
    });

    const qAccs = query(collection(db, 'accounts'), where('userId', '==', user.uid));
    const unsubAccs = onSnapshot(qAccs, (snapshot) => {
      setAccounts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qTrans = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    const unsubTrans = onSnapshot(qTrans, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      data.sort((a: any, b: any) => b.timestamp.localeCompare(a.timestamp));
      setTransactions(data);
    });

    const fetchInsights = async () => {
       if (transactions.length > 0) {
         const res = await getFinancialInsights(transactions.slice(0, 5));
         setInsights(res);
       }
    };
    fetchInsights();
    return () => {
      unsubUser();
      unsubAccs();
      unsubTrans();
    };
  }, [user]);

  const handleDeleteTransaction = async (id: string) => {
    if (confirm('Excluir esta transação?')) {
      try {
        await deleteDoc(doc(db, 'transactions', id));
      } catch (error) {
        console.error("Erro ao excluir:", error);
      }
    }
  };

  const totalBalance = accounts.reduce((acc, curr) => acc + (curr.balance || 0), 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + (curr.amount || 0), 0);
  
  const financialScore = calculateFinancialScore(transactions, accounts);
  const scoreText = financialScore >= 90 ? 'Excelente' : 
                   financialScore >= 75 ? 'Saudável' : 
                   financialScore >= 50 ? 'Regular' : 'Crítico';

  const scoreMessage = financialScore >= 90 ? 'Seu controle é exemplar. Continue assim!' :
                      financialScore >= 75 ? 'Você está no caminho certo. Pequenos ajustes ajudam.' :
                      financialScore >= 50 ? 'Atenção aos seus gastos fixos este mês.' : 'Seus gastos superaram seus ganhos.';

  // 3D Tilt state
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget.getBoundingClientRect();
    const x = (e.clientY - card.top - card.height / 2) / 10;
    const y = (e.clientX - card.left - card.width / 2) / -10;
    setRotate({ x, y });
  };

  const handleAddTransaction = async (type: 'income' | 'expense') => {
    if (!user || !amount) return;
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        amount: parseFloat(amount),
        type,
        description,
        category,
        timestamp: new Date().toISOString(),
        status: 'completed'
      });
      if (accounts.length > 0) {
        const accRef = doc(db, 'accounts', accounts[0].id);
        const newBal = type === 'income' ? (accounts[0].balance || 0) + parseFloat(amount) : (accounts[0].balance || 0) - parseFloat(amount);
        await updateDoc(accRef, { balance: newBal });
      }
      if (navigator.vibrate) navigator.vibrate([10, 30, 10]);
      closeModal();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddAccount = async () => {
    if (!user || !accountName) return;
    try {
      await addDoc(collection(db, 'accounts'), {
        userId: user.uid,
        name: accountName,
        balance: parseFloat(amount) || 0,
        type: 'checking',
        currency: 'BRL',
        updatedAt: new Date().toISOString()
      });
      if (navigator.vibrate) navigator.vibrate(20);
      closeModal();
    } catch (e) {
      console.error(e);
    }
  };

  const closeModal = () => {
    setShowAddModal(null);
    setAmount('');
    setDescription('');
    setAccountName('');
    setCategory('Outros');
  };

  return (
    <div className="min-h-screen bg-bg pb-32 pt-safe transition-colors duration-500 text-text-main relative">
      <header className="px-6 pt-6 pb-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <motion.div 
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/settings')}
            className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center overflow-hidden border border-gray-100 cursor-pointer"
          >
            {userData?.photoURL || user?.photoURL ? (
              <img src={userData?.photoURL || user?.photoURL} alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="text-base font-black text-primary">{userData?.displayName?.[0] || user?.displayName?.[0] || 'U'}</div>
            )}
          </motion.div>
          <div>
            <p className="text-[10px] font-black text-text-sub opacity-40 uppercase tracking-widest">Bem-vindo(a),</p>
          <div className="flex items-center space-x-2">
            <p className="text-sm font-black text-text-main leading-none">
              {userData?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Usuário'}
            </p>
            {userData?.isPro && (
              <div className="px-1.5 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 rounded-md shadow-sm">
                <span className="text-[7px] font-black text-white uppercase tracking-wider">PRO</span>
              </div>
            )}
          </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <button 
             onClick={() => navigate('/achievements')}
             className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-amber-500 active:scale-95 transition-all"
           >
              <Trophy size={18} />
           </button>
           <button 
             onClick={() => setShowBalance(!showBalance)}
             className="w-10 h-10 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-text-sub active:scale-95 transition-all"
           >
              {showBalance ? <Eye size={18} /> : <EyeOff size={18} />}
           </button>
        </div>
      </header>

      <main className="px-5 space-y-8">
        {/* Financial Health AI-Powered Banner */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 bg-gradient-to-br from-primary to-[#9B87FF] rounded-[32px] text-white shadow-xl shadow-primary/20 relative overflow-hidden group cursor-pointer"
          onClick={() => navigate('/analytics')}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                 <Zap size={14} className={cn("fill-current", financialScore >= 75 ? "text-amber-300" : "text-rose-300")} />
                 <p className="text-[10px] font-black uppercase tracking-[2px] opacity-70">Saúde Financeira AI</p>
              </div>
              <h3 className="text-2xl font-black">Score: {financialScore}/100</h3>
              <p className="text-[10px] font-medium opacity-80 max-w-[180px]">
                {scoreMessage}
              </p>
            </div>
            <div className="relative flex items-center justify-center">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/20" />
                <motion.circle 
                  cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="8" fill="transparent"
                  strokeDasharray={213.6}
                  initial={{ strokeDashoffset: 213.6 }}
                  animate={{ strokeDashoffset: 213.6 * (1 - (financialScore / 100)) }}
                  transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
                  className="text-white"
                />
              </svg>
              <span className="absolute text-[10px] font-black uppercase tracking-tight">{scoreText}</span>
            </div>
          </div>
        </motion.section>

        <motion.section 
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setRotate({ x: 0, y: 0 })}
          animate={{ rotateX: rotate.x, rotateY: rotate.y }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="bg-primary text-white rounded-[32px] p-8 pb-10 shadow-2xl shadow-primary/30 relative overflow-hidden preserve-3d"
        >
            <div className="relative z-10 pt-4 flex flex-col items-center">
              <div className="w-full flex justify-between items-start mb-10">
                 <div className="space-y-1">
                    <p className="text-[10px] font-black tracking-[3px] opacity-60 uppercase">{t('dashboard.balance')}</p>
                    <div className="flex items-center space-x-2">
                       <span className="text-3xl font-black tracking-tighter">
                          {showBalance ? formatCurrency(totalBalance, currency, language) : '••••••'}
                       </span>
                    </div>
                 </div>
                 <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                    <CircuitBoard size={24} className="opacity-60" />
                 </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-4">
                  <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/10 text-left">
                     <p className="text-[8px] font-black opacity-60 uppercase tracking-[2px] mb-2">{t('dashboard.spent')}</p>
                     <div className="flex items-center space-x-2 font-black text-sm">
                        <TrendingDown size={16} className="text-rose-300" />
                        <span>{showBalance ? formatCurrency(totalExpense, currency, language) : '•••'}</span>
                     </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/10 text-left">
                     <p className="text-[8px] font-black opacity-60 uppercase tracking-[2px] mb-2">{t('dashboard.receipt')}</p>
                     <div className="flex items-center space-x-2 font-black text-sm">
                        <TrendingUp size={16} className="text-emerald-300" />
                        <span>{showBalance ? formatCurrency(totalIncome, currency, language) : '•••'}</span>
                     </div>
                  </div>
              </div>
           </div>
           
           <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mr-24 -mt-24" />
           <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/20 rounded-full blur-3xl -ml-16 -mb-16" />
        </motion.section>

        {/* Bento AI Section */}
        <section className="grid grid-cols-2 gap-4">
           <motion.div 
             whileTap={{ scale: 0.98 }}
             onClick={() => navigate('/ai')}
             className="p-6 bg-indigo-600 rounded-[32px] text-white space-y-4 relative overflow-hidden group cursor-pointer shadow-lg shadow-indigo-200"
           >
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center relative z-10">
                 <Sparkles size={20} className="group-hover:animate-spin" />
              </div>
              <div className="relative z-10">
                 <h3 className="font-black text-sm tracking-tight">FinAI Chat</h3>
                 <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest mt-1">Sua Inteligência</p>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 transition-transform group-hover:scale-125">
                 <Cpu size={80} />
              </div>
           </motion.div>

           <div className="grid grid-rows-2 gap-4">
              <motion.div 
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/budgets')}
                className="p-4 bg-white border border-gray-50 rounded-3xl shadow-sm flex items-center space-x-3 cursor-pointer"
              >
                 <div className="w-10 h-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center">
                    <Target size={18} />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-text-main">Orçamentos</span>
              </motion.div>
              <motion.div 
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/subscriptions')}
                className="p-4 bg-white border border-gray-50 rounded-3xl shadow-sm flex items-center space-x-3 cursor-pointer"
              >
                 <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
                    <CalendarRange size={18} />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-text-main">Assinaturas</span>
              </motion.div>
           </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
            <ActionTile 
              icon={<ArrowDownCircle />} 
              label={t('dashboard.income')} 
              onClick={() => { setShowAddModal('income'); if (navigator.vibrate) navigator.vibrate(10); }}
              variant="emerald"
            />
            <ActionTile 
              icon={<ArrowUpCircle />} 
              label={t('dashboard.expense')} 
              onClick={() => { setShowAddModal('expense'); if (navigator.vibrate) navigator.vibrate(10); }}
              variant="rose"
            />
        </section>

        <section className="grid grid-cols-4 gap-3">
            <ActionTileSmall icon={<TrendingDown />} label={t('dashboard.fixed')} onClick={() => navigate('/fixed')} />
            <ActionTileSmall icon={<Landmark />} label={t('dashboard.vault')} onClick={() => navigate('/vault')} />
            <ActionTileSmall icon={<Activity />} label={t('dashboard.analysis')} onClick={() => navigate('/analytics')} />
            <ActionTileSmall icon={<CreditCard />} label={t('dashboard.cards')} onClick={() => navigate('/credit')} />
        </section>

        <section className="space-y-4">
           <div className="flex justify-between items-center px-1">
              <h2 className="text-xl font-black tracking-tighter">{t('dashboard.recent')}</h2>
              <button 
                onClick={() => navigate('/transactions')}
                className="text-[10px] font-black uppercase tracking-widest text-primary px-4 py-2 bg-primary/5 rounded-full"
              >
                {t('dashboard.seeAll')}
              </button>
           </div>
            <div className="space-y-3 pb-4">
              {transactions.length === 0 ? (
                <div className="py-16 text-center bg-gray-50/50 rounded-[40px] border border-dashed border-gray-100">
                  <ShoppingBag size={32} className="mx-auto text-gray-200 mb-4" />
                  <p className="text-[10px] font-black text-text-sub opacity-30 uppercase tracking-[3px]">Explorar Gastos</p>
                </div>
              ) : (
                transactions.slice(0, 4).map((t) => (
                  <HistoryItem 
                    key={t.id}
                    category={t.category}
                    label={t.description}
                    amount={t.amount}
                    date={formatRelativeDate(t.timestamp, language)}
                    isPos={t.type === 'income'}
                    isCredit={t.isCredit}
                    onDelete={() => handleDeleteTransaction(t.id)}
                    currency={currency}
                    lang={language}
                  />
                ))
              )}
            </div>
        </section>
      </main>

      {/* Floating Magic Button */}
      <div className="fixed bottom-24 right-6 z-50">
         <motion.button
           whileHover={{ scale: 1.1, rotate: 5 }}
           whileTap={{ scale: 0.9 }}
           onClick={() => navigate('/ai')}
           className="w-16 h-16 bg-primary text-white rounded-[24px] shadow-2xl shadow-primary/40 flex items-center justify-center relative overflow-hidden group"
         >
            <div className="absolute inset-0 bg-gradient-to-tr from-accent/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <Sparkles size={28} className="relative z-10" />
            <motion.div 
               animate={{ rotate: 360 }}
               transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
               className="absolute inset-0 border-2 border-dashed border-white/20 rounded-[24px] scale-125"
            />
         </motion.button>
      </div>

      <AnimatePresence>
         {(showAddModal || showThemePicker) && (
           <>
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={closeModal}
               className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
             />
             <motion.div 
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               transition={{ type: "spring", damping: 25, stiffness: 200 }}
               className="fixed bottom-0 left-0 right-0 bg-card rounded-t-[40px] z-[110] p-8 pb-12 shadow-2xl"
             >
                {showThemePicker ? (
                   <ThemePicker theme={theme} setTheme={setTheme} setShowThemePicker={setShowThemePicker} />
                ) : (
                   <AddModalContent 
                     type={showAddModal} 
                     closeModal={closeModal} 
                     amount={amount} 
                     setAmount={setAmount}
                     description={description}
                     setDescription={handleDescriptionChange}
                     category={category}
                     setCategory={setCategory}
                     handleSubmit={showAddModal === 'account' ? handleAddAccount : () => handleAddTransaction(showAddModal as any)}
                     currency={currency}
                     lang={language}
                   />
                )}
             </motion.div>
           </>
         )}
      </AnimatePresence>

      <BottomNav />
      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </div>
  );
}

function ActionTile({ icon, label, onClick, variant }: any) {
  const variantClasses = {
    emerald: "bg-emerald-50 text-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.2)]",
    rose: "bg-rose-50 text-rose-600 shadow-[0_0_15px_rgba(244,63,94,0.2)]",
    default: "bg-primary/5 text-primary"
  };

  const currentVariant = variant === 'emerald' ? variantClasses.emerald : 
                         variant === 'rose' ? variantClasses.rose : 
                         variantClasses.default;

  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center space-y-2 p-4 rounded-[32px] bg-white border border-gray-50 active:scale-95 transition-all text-text-sub shadow-sm",
      )}
    >
       <div className={cn(
         "w-14 h-14 rounded-2xl flex items-center justify-center transition-all",
         currentVariant
       )}>
          {React.cloneElement(icon as React.ReactElement, { size: 24, strokeWidth: 2.5 })}
       </div>
       <span className="text-[10px] font-black uppercase tracking-widest leading-none">{label}</span>
    </button>
  );
}

function ActionTileSmall({ icon, label, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center space-y-2 p-3 rounded-2xl bg-white border border-gray-50 active:scale-95 transition-all text-text-sub shadow-sm"
    >
       <div className="w-10 h-10 bg-gray-50 text-text-sub rounded-xl flex items-center justify-center">
          {React.cloneElement(icon as React.ReactElement, { size: 18, strokeWidth: 2.5 })}
       </div>
       <span className="text-[8px] font-black uppercase tracking-widest leading-none opacity-60">{label}</span>
    </button>
  );
}

const CATEGORY_ICONS: Record<string, any> = {
  'Salário': <Landmark />,
  'Freelance': <Briefcase />,
  'Pix': <Zap />,
  'Venda': <ShoppingBag />,
  'Investimento': <TrendingUp />,
  'Presente': <Gift />,
  'Comida': <Utensils />,
  'Mercado': <ShoppingBag />,
  'Lazer': <Coffee />,
  'Transporte': <Car />,
  'Saúde': <Heart />,
  'Casa': <Home />,
  'Educação': <BookOpen />,
  'Assinatura': <Receipt />,
  'Outros': <Tag />
};

function HistoryItem({ label, amount, date, category, isPos = false, isCredit = false, onDelete, currency, lang }: any) {
  const icon = CATEGORY_ICONS[category] || <Tag />;
  return (
    <div className="group relative">
      <div className="utility-card !p-3 flex items-center justify-between border-transparent active:scale-[0.98] transition-all">
         <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-50/50 rounded-xl flex items-center justify-center text-text-sub opacity-70">
               {React.cloneElement(icon as React.ReactElement, { size: 16 })}
            </div>
            <div className="min-w-0">
               <h4 className="text-xs font-black text-text-main truncate leading-tight">{label || category}</h4>
               <div className="flex items-center space-x-2">
                 <p className="text-[7px] font-black text-text-sub opacity-40 uppercase tracking-widest truncate">{category} • {date}</p>
                 {isCredit && (
                   <span className="px-1 py-0.5 bg-rose-50 text-rose-500 rounded text-[5px] font-black uppercase tracking-widest border border-rose-100/50">Crédito</span>
                 )}
               </div>
            </div>
         </div>
         <div className="flex items-center space-x-3">
            <p className={cn("text-xs font-black tracking-tighter", isPos ? "text-emerald-500" : "text-rose-500")}>
               {isPos ? '+' : '-'}{formatCurrency(Math.abs(amount), currency, lang)}
            </p>
            <button 
              onClick={onDelete}
              className="text-rose-500 opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-50 rounded-lg transition-all"
            >
              <Trash2 size={14} />
            </button>
         </div>
      </div>
    </div>
  );
}

function ThemePicker({ theme, setTheme, setShowThemePicker }: any) {
  const themeOptions = [
    { id: 'default', label: 'Roxo Neumorphic', color: 'bg-[#7B61FF]' },
    { id: 'ocean', label: 'Azul Oceano', color: 'bg-[#0ea5e9]' },
    { id: 'dark', label: 'Dark Mode', color: 'bg-[#1E293B]' },
  ];
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold tracking-tight">Personalize seu visual</h3>
        <button onClick={() => setShowThemePicker(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {themeOptions.map((opt) => (
          <button key={opt.id} onClick={() => { setTheme(opt.id); setShowThemePicker(false); }} className={cn("flex items-center justify-between p-5 rounded-3xl border-2 transition-all", theme === opt.id ? "border-primary bg-primary/5" : "border-gray-50")}>
            <div className="flex items-center space-x-4">
              <div className={cn("w-10 h-10 rounded-2xl", opt.color)} />
              <span className="font-bold">{opt.label}</span>
            </div>
            {theme === opt.id && <div className="w-3 h-3 bg-primary rounded-full" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function AddModalContent({ 
  type, closeModal, amount, setAmount, description, setDescription, 
  category, setCategory, handleSubmit, currency, lang 
}: any) {
  const categories = type === 'income' ? [
    { id: 'Salário', icon: <Landmark />, color: 'bg-emerald-500' },
    { id: 'Freelance', icon: <Briefcase />, color: 'bg-blue-500' },
    { id: 'Pix', icon: <Zap />, color: 'bg-teal-500' },
    { id: 'Venda', icon: <ShoppingBag />, color: 'bg-orange-500' },
    { id: 'Investimento', icon: <TrendingUp />, color: 'bg-indigo-500' },
    { id: 'Presente', icon: <Gift />, color: 'bg-pink-500' },
    { id: 'Outros', icon: <Tag />, color: 'bg-gray-400' },
  ] : [
    { id: 'Comida', icon: <Utensils />, color: 'bg-orange-500' },
    { id: 'Mercado', icon: <ShoppingBag />, color: 'bg-amber-500' },
    { id: 'Lazer', icon: <Coffee />, color: 'bg-pink-500' },
    { id: 'Transporte', icon: <Car />, color: 'bg-blue-500' },
    { id: 'Saúde', icon: <Heart />, color: 'bg-rose-500' },
    { id: 'Casa', icon: <Home />, color: 'bg-indigo-500' },
    { id: 'Educação', icon: <BookOpen />, color: 'bg-purple-500' },
    { id: 'Assinatura', icon: <Receipt />, color: 'bg-sky-500' },
    { id: 'Outros', icon: <Tag />, color: 'bg-gray-400' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-xl font-black tracking-tighter text-text-main">
          {type === 'income' ? 'Nova Receita' : type === 'expense' ? 'Nova Despesa' : 'Nova Conta'}
        </h2>
        <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-text-sub active:scale-95 transition-all">
          <X size={14} />
        </button>
      </div>

      <div className="space-y-5 max-h-[75vh] overflow-y-auto no-scrollbar pb-6 px-1">
        {type !== 'account' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <p className="text-[10px] font-black uppercase tracking-[2px] text-text-main/60">Categorias</p>
              {description.length > 3 && (
                <button 
                  onClick={async () => {
                    const res = await suggestCategory(description);
                    if (res) setCategory(res);
                  }}
                  className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center space-x-1 active:scale-95"
                >
                  <Sparkles size={8} className="fill-current" />
                  <span>Sugerir por AI</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-2xl border transition-all active:scale-95",
                    category === cat.id 
                      ? "border-primary bg-primary/10 text-primary shadow-sm" 
                      : "border-transparent bg-gray-50/50 text-text-sub opacity-80"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-colors",
                    category === cat.id ? "bg-primary text-white" : "bg-white text-text-sub shadow-sm"
                  )}>
                    {React.cloneElement(cat.icon as React.ReactElement, { size: 16 })}
                  </div>
                  <span className={cn(
                    "text-[9px] font-black text-center leading-tight truncate w-full px-1",
                    category === cat.id ? "text-primary" : "text-text-main"
                  )}>{cat.id}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-[10px] font-black uppercase tracking-[2px] text-text-main/60">Valor e Descrição</p>
          <div className="space-y-2">
            <div className="relative group">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-base font-black opacity-30 group-focus-within:opacity-100 transition-opacity">
                {currency?.split(' ')[1] || 'R$'}
              </span>
              <input 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                autoFocus
                className="w-full h-14 bg-gray-100/40 rounded-2xl pl-14 pr-6 text-xl font-black outline-none border border-transparent focus:border-primary/30 transition-all"
              />
            </div>
            
            <input 
              type="text" 
              value={description} 
              onChange={e => setDescription(e.target.value)}
              placeholder={type === 'account' ? "Nome da Conta (ex: Nubank)" : "O que é isso?"}
              className="w-full h-12 bg-gray-100/40 rounded-2xl px-6 font-bold text-xs outline-none border border-transparent focus:border-primary/30 transition-all"
            />
          </div>
        </div>

        <button 
          onClick={handleSubmit}
          className="w-full bg-primary text-white py-4 mt-2 rounded-2xl font-black text-xs uppercase tracking-[2px] shadow-xl shadow-primary/20 active:scale-[0.98] transition-all"
        >
          {type === 'account' ? 'SALVAR CONTA' : 'LANÇAR AGORA'}
        </button>
      </div>
    </div>
  );
}
