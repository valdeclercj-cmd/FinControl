import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Settings, Lock, Eye, Download, 
  PieChart, Plus, X, CreditCard as CardIcon, 
  Trash2, CheckCircle2, AlertCircle, Calendar, Trash,
  ChevronRight, CircuitBoard, LayoutGrid, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, deleteDoc, Timestamp } from 'firebase/firestore';

interface CreditCard {
  id: string;
  name: string;
  limit: number;
  available: number;
  cardNumber: string;
  expiry: string;
  dueDate: number;
  color: string;
}

interface Invoice {
  id: string;
  cardId: string;
  month: string;
  amount: number;
  status: 'open' | 'paid' | 'overdue';
  dueDate: string;
}

export default function CreditCardScreen() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [cardTransactions, setCardTransactions] = useState<any[]>([]);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  
  // Add Expense Form
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseCat, setExpenseCat] = useState('Outros');

  const [newName, setNewName] = useState('');
  const [newLimit, setNewLimit] = useState('');
  const [newLast4, setNewLast4] = useState('');
  const [newDueDate, setNewDueDate] = useState('10');

  const user = auth.currentUser;
  const activeCard = cards[activeCardIndex];

  useEffect(() => {
    if (!user) return;

    const cardsQuery = query(collection(db, 'creditCards'), where('userId', '==', user.uid));
    const unsubCards = onSnapshot(cardsQuery, (snapshot) => {
      const cardsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CreditCard));
      setCards(cardsList);
    });

    const invoicesQuery = query(collection(db, 'invoices'), where('userId', '==', user.uid));
    const unsubInvoices = onSnapshot(invoicesQuery, (snapshot) => {
      const invoicesList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
      setInvoices(invoicesList);
    });

    return () => {
      unsubCards();
      unsubInvoices();
    };
  }, [user]);

  useEffect(() => {
    if (!user || !activeCard) return;

    const q = query(
      collection(db, 'transactions'), 
      where('userId', '==', user.uid),
      where('cardId', '==', activeCard.id)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      list.sort((a: any, b: any) => b.timestamp.localeCompare(a.timestamp));
      setCardTransactions(list);
    });

    return () => unsub();
  }, [user, activeCard?.id]);

  const handleAddCard = async () => {
    if (!user || !newName || !newLimit) return;
    
    const colors = ['bg-primary', 'bg-[#1e293b]', 'bg-[#b91c1c]', 'bg-[#15803d]', 'bg-[#0369a1]'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    await addDoc(collection(db, 'creditCards'), {
      userId: user.uid,
      name: newName,
      limit: parseFloat(newLimit),
      available: parseFloat(newLimit),
      cardNumber: `•••• •••• •••• ${newLast4.padStart(4, '0')}`,
      expiry: '12/30',
      dueDate: parseInt(newDueDate),
      color: randomColor,
      status: 'active'
    });

    setShowAddCard(false);
    setNewName('');
    setNewLimit('');
    setNewLast4('');
  };

  const handleAddExpense = async () => {
    if (!user || !activeCard || !expenseAmount) return;

    try {
      const amount = parseFloat(expenseAmount);
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        cardId: activeCard.id,
        amount,
        type: 'expense',
        description: expenseDesc || 'Compra no Crédito',
        category: expenseCat,
        timestamp: new Date().toISOString(),
        isCredit: true
      });

      await updateDoc(doc(db, 'creditCards', activeCard.id), {
        available: activeCard.available - amount
      });

      if (navigator.vibrate) navigator.vibrate(20);
      setShowAddExpense(false);
      setExpenseAmount('');
      setExpenseDesc('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCard = async () => {
    if (!activeCard) return;
    if (confirm(`Excluir o cartão ${activeCard.name}?`)) {
      await deleteDoc(doc(db, 'creditCards', activeCard.id));
      setActiveCardIndex(0);
    }
  };

  const updateInvoiceStatus = async (invoiceId: string, status: 'paid' | 'overdue' | 'open') => {
    await updateDoc(doc(db, 'invoices', invoiceId), { status });
  };

  const deleteInvoice = async (invoiceId: string) => {
    await deleteDoc(doc(db, 'invoices', invoiceId));
  };

  const cardInvoices = invoices.filter(inv => inv.cardId === activeCard?.id);
  const spentAmount = activeCard ? activeCard.limit - activeCard.available : 0;
  const usagePercent = activeCard ? (spentAmount / activeCard.limit) * 100 : 0;

  return (
    <div className="min-h-screen bg-bg pb-32 pt-safe transition-colors duration-500">
      <header className="px-8 pt-12 pb-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)] text-text-sub active:scale-95 transition-all">
          <ChevronLeft size={20} />
        </button>
        <div className="bg-white px-6 py-2 rounded-full shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)]">
           <span className="text-xs font-bold uppercase tracking-widest text-text-sub">Meus Cartões</span>
        </div>
        <button onClick={() => setShowAddCard(true)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)] text-primary active:scale-95 transition-all">
          <Plus size={20} />
        </button>
      </header>

      <main className="px-8 pt-4 space-y-10">
        {/* Horizontal Swiper */}
        <div className="relative overflow-hidden -mx-8 px-8">
          <motion.div 
            drag="x"
            dragConstraints={{ left: -(cards.length - 1) * 320, right: 0 }}
            className="flex space-x-6 pb-8 cursor-grab active:cursor-grabbing"
          >
            {cards.length > 0 ? (
              cards.map((card, index) => (
                <motion.div 
                  key={card.id}
                  onClick={() => setActiveCardIndex(index)}
                  animate={{ 
                    scale: activeCardIndex === index ? 1 : 0.88,
                    opacity: activeCardIndex === index ? 1 : 0.4,
                    x: activeCardIndex === index ? 0 : index < activeCardIndex ? 20 : -20
                  }}
                  className={cn(
                    "flex-shrink-0 w-[300px] aspect-[1.6/1] p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden transition-all duration-500",
                    card.color,
                    activeCardIndex === index ? "shadow-primary/30" : "shadow-none"
                  )}
                >
                  <div className="flex justify-between items-start mb-10 relative z-10">
                    <div className="w-10 h-8 bg-white/20 rounded-lg backdrop-blur-md flex items-center justify-center">
                       <CircuitBoard size={18} className="opacity-40" />
                    </div>
                    <Globe size={18} className="opacity-40" />
                  </div>
                  <div className="space-y-4 relative z-10">
                    <span className="text-xl tracking-[0.2em] font-black opacity-90">{card.cardNumber}</span>
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest leading-none">Titular</p>
                        <p className="text-sm font-bold uppercase tracking-tight">{user?.displayName?.toUpperCase() || 'NOME DO USUÁRIO'}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest leading-none">Validade</p>
                        <p className="text-sm font-bold">{card.expiry}</p>
                      </div>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
                </motion.div>
              ))
            ) : (
              <div 
                onClick={() => setShowAddCard(true)}
                className="w-full h-48 rounded-[32px] bg-white shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)] flex flex-col items-center justify-center space-y-3 cursor-pointer mx-auto"
              >
                <CardIcon size={32} className="text-gray-200" />
                <p className="text-xs font-bold text-text-sub uppercase tracking-widest">Adicionar Cartão</p>
              </div>
            )}
          </motion.div>
          {/* Indicators */}
          <div className="flex justify-center space-x-2 mt-[-10px]">
             {cards.map((_, i) => (
               <div key={i} className={cn("w-1.5 h-1.5 rounded-full transition-all duration-300", i === activeCardIndex ? "bg-primary w-4" : "bg-gray-200")} />
             ))}
          </div>
        </div>

        {activeCard && (
          <motion.div 
            key={activeCard.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            {/* Quick Summary Card */}
            <div className="utility-card !p-8 space-y-8 border-none shadow-[10px_10px_30px_rgba(0,0,0,0.02),-10px_-10px_30px_rgba(255,255,255,1)]">
              <div className="flex justify-between items-start">
                 <div>
                    <h3 className="text-xs font-bold text-text-sub uppercase tracking-[2px] mb-2 opacity-60">Fatura Atual</h3>
                    <p className="text-3xl font-black text-text-main tracking-tighter">
                      {formatCurrency(spentAmount)}
                    </p>
                 </div>
                 <div className="text-right">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-[2px] mb-1">Vencimento</h3>
                    <p className="font-bold text-xl text-primary tracking-tighter">Dia {activeCard.dueDate}</p>
                 </div>
              </div>
              
              <div className="space-y-3">
                 <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden shadow-[inset_1px_1px_3px_rgba(0,0,0,0.05)]">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(usagePercent, 100)}%` }}
                      className={cn("h-full rounded-full transition-all duration-700", activeCard.color)} 
                    />
                 </div>
                 <div className="flex justify-between items-center text-[10px] font-bold text-text-sub uppercase tracking-widest opacity-60">
                    <span>Disponível: {formatCurrency(activeCard.available)}</span>
                    <span>Limite: {formatCurrency(activeCard.limit)}</span>
                 </div>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-4 gap-4">
               <RoundAction icon={<Plus size={18} />} label="Lançar" onClick={() => setShowAddExpense(true)} />
               <RoundAction icon={<Lock size={18} />} label="Bloquear" />
               <RoundAction icon={<Settings size={18} />} label="Ajustar" />
               <RoundAction icon={<Trash2 size={18} />} label="Excluir" onClick={handleDeleteCard} variant="rose" />
            </div>

            {/* Transactions Section */}
            <section className="space-y-6">
              <div className="flex justify-between items-center px-2">
                <h3 className="text-xl font-bold tracking-tight text-text-main">Compras Recentes</h3>
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)] text-text-sub">
                  <Download size={16} />
                </div>
              </div>

              {cardTransactions.length > 0 ? (
                <div className="space-y-3">
                   {cardTransactions.slice(0, 5).map(t => (
                     <div key={t.id} className="utility-card !p-3 flex items-center justify-between border-none shadow-sm">
                        <div className="flex items-center space-x-3">
                           <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center opacity-60">
                              <CardIcon size={16} />
                           </div>
                           <div>
                              <p className="text-xs font-black text-text-main leading-tight">{t.description}</p>
                              <p className="text-[8px] font-bold text-text-sub uppercase tracking-widest opacity-40">{t.category} • {new Date(t.timestamp).toLocaleDateString()}</p>
                           </div>
                        </div>
                        <p className="text-xs font-black text-rose-500">
                           -{formatCurrency(t.amount)}
                        </p>
                     </div>
                   ))}
                </div>
              ) : (
                <div className="utility-card !bg-transparent border-2 border-dashed border-gray-100 flex flex-col items-center justify-center p-12 text-center opacity-40">
                  <Download size={32} className="text-gray-300 mb-4" />
                  <p className="text-xs font-bold text-text-sub uppercase tracking-widest">Sem compras neste cartão</p>
                </div>
              )}
            </section>

            {/* Invoices List */}
            <section className="space-y-6">
              <div className="flex justify-between items-center px-2">
                <h3 className="text-xl font-bold tracking-tight text-text-main">Histórico e Faturas</h3>
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)] text-text-sub">
                  <LayoutGrid size={16} />
                </div>
              </div>

              {cardInvoices.length > 0 ? (
                <div className="space-y-4">
                  {cardInvoices.map(invoice => (
                    <InvoiceItem 
                      key={invoice.id} 
                      invoice={invoice} 
                      onPay={() => updateInvoiceStatus(invoice.id, 'paid')}
                      onDelete={() => deleteInvoice(invoice.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="utility-card !bg-transparent border-2 border-dashed border-gray-100 flex flex-col items-center justify-center p-12 text-center opacity-40">
                  <LayoutGrid size={32} className="text-gray-300 mb-4" />
                  <p className="text-xs font-bold text-text-sub uppercase tracking-widest">Ainda sem faturas</p>
                </div>
              )}
            </section>
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {showAddCard && (
           <AddCardModal 
             close={() => setShowAddCard(false)} 
             onAdd={handleAddCard}
             name={newName} setName={setNewName}
             limit={newLimit} setLimit={setNewLimit}
             last4={newLast4} setLast4={setNewLast4}
             dueDate={newDueDate} setDueDate={setNewDueDate}
           />
        )}
        {showAddExpense && (
           <AddExpenseModal 
             close={() => setShowAddExpense(false)}
             onAdd={handleAddExpense}
             amount={expenseAmount} setAmount={setExpenseAmount}
             desc={expenseDesc} setDesc={setExpenseDesc}
             cat={expenseCat} setCat={setExpenseCat}
           />
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}

function RoundAction({ icon, label, onClick, variant }: any) {
  return (
    <div className="flex flex-col items-center space-y-3">
      <button 
        onClick={onClick}
        className={cn(
          "w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-[4px_4px_10px_rgba(0,0,0,0.05),-4px_-4px_10px_rgba(255,255,255,1)] active:scale-95 active:shadow-inner transition-all",
          variant === 'rose' ? "text-rose-500" : "text-primary"
        )}
      >
        {icon}
      </button>
      <span className="text-[10px] font-bold text-text-sub uppercase tracking-widest opacity-60">{label}</span>
    </div>
  );
}

function InvoiceItem({ invoice, onPay, onDelete }: any) {
  const [expanded, setExpanded] = useState(false);
  const statusColors = {
    paid: 'text-emerald-500 bg-emerald-50',
    open: 'text-primary bg-primary/5',
    overdue: 'text-rose-500 bg-rose-50'
  };

  return (
    <div className="utility-card !mb-0 border-none shadow-[4px_4px_15px_rgba(0,0,0,0.02),-4px_-4px_15px_rgba(255,255,255,1)] overflow-hidden">
      <div 
        className="flex items-center justify-between p-2 cursor-pointer" 
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center space-x-4">
          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs neumorphic-inset", statusColors[invoice.status])}>
            {invoice.month.slice(0, 3).toUpperCase()}
          </div>
          <div>
            <h4 className="text-sm font-bold text-text-main">{invoice.month}</h4>
            <p className="text-[9px] font-bold text-text-sub uppercase tracking-widest opacity-60">{invoice.status}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 text-right">
           <div>
              <p className="text-sm font-black text-text-main">{formatCurrency(invoice.amount)}</p>
              <p className="text-[8px] font-bold text-text-sub uppercase tracking-widest opacity-40">Vencimento {invoice.dueDate}</p>
           </div>
           <motion.div animate={{ rotate: expanded ? 180 : 0 }}>
              <ChevronRight size={16} className="opacity-20" />
           </motion.div>
        </div>
      </div>
      
      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="p-4 pt-6 mt-4 border-t border-gray-50 space-y-4"
          >
             <div className="flex space-x-2">
                {invoice.status !== 'paid' && (
                  <button onClick={onPay} className="flex-1 bg-emerald-500 text-white py-3 rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-transform">
                    Pagar Fatura
                  </button>
                )}
                <button onClick={onDelete} className="p-3 bg-gray-50 text-rose-400 rounded-2xl active:bg-rose-50 transition-colors">
                  <Trash2 size={16} />
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AddExpenseModal({ close, onAdd, amount, setAmount, desc, setDesc, cat, setCat }: any) {
  const cats = ['Alimentação', 'Assinatura', 'Transporte', 'Lazer', 'Saúde', 'Shopping', 'Outros'];
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" />
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[40px] p-10 pb-16 z-[110] shadow-2xl">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold tracking-tight">Novo Gasto no Crédito</h2>
          <button onClick={close} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-6">
           <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" autoFocus className="w-full h-14 bg-gray-100 rounded-2xl px-6 text-xl font-bold outline-none neumorphic-inset" />
           <input type="text" value={desc} onChange={e => setDesc(e.target.value)} placeholder="O que você comprou?" className="w-full h-12 bg-gray-100 rounded-2xl px-6 font-bold outline-none neumorphic-inset" />
           <div className="flex flex-wrap gap-2">
              {cats.map(c => (
                <button key={c} onClick={() => setCat(c)} className={cn("px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all", cat === c ? "bg-primary text-white" : "bg-gray-100 text-text-sub opacity-60")}>
                  {c}
                </button>
              ))}
           </div>
           <button onClick={onAdd} className="w-full bg-primary text-white py-5 rounded-3xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-transform">
             Lançar Gasto
           </button>
        </div>
      </motion.div>
    </>
  );
}

function AddCardModal({ close, onAdd, name, setName, limit, setLimit, last4, setLast4, dueDate, setDueDate }: any) {
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" />
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[40px] p-10 pb-16 z-[110] shadow-2xl">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold tracking-tight">Adicionar Cartão</h2>
          <button onClick={close} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-6">
           <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Apelido do Cartão" className="w-full h-14 bg-gray-100 rounded-2xl px-6 font-bold outline-none neumorphic-inset" />
           <div className="grid grid-cols-2 gap-4">
              <input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="Limite Total" className="h-14 bg-gray-100 rounded-2xl px-6 font-bold outline-none neumorphic-inset" />
              <input type="text" value={last4} onChange={e => setLast4(e.target.value)} placeholder="Últimos 4 Dígitos" maxLength={4} className="h-14 bg-gray-100 rounded-2xl px-6 font-bold outline-none neumorphic-inset" />
           </div>
           <button onClick={onAdd} className="w-full bg-primary text-white py-5 rounded-3xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-transform">
             Criar Cartão
           </button>
        </div>
      </motion.div>
    </>
  );
}
