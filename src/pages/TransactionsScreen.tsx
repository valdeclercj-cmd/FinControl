import React, { useState, useEffect } from 'react';
import { ChevronLeft, Search, Filter, TrendingDown, TrendingUp, Trash2, RefreshCw, MoreVertical, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, formatDate, formatRelativeDate, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot, doc, deleteDoc, orderBy } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { exportToCSV } from '../lib/exportUtils';

export default function TransactionsScreen() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'transactions'), 
      where('userId', '==', user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort client-side to avoid index requirement
      data.sort((a: any, b: any) => b.timestamp.localeCompare(a.timestamp));
      setTransactions(data);
    });

    return () => unsub();
  }, [user]);

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = (tx.description || tx.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || tx.type === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      try {
        await deleteDoc(doc(db, 'transactions', id));
      } catch (error) {
        console.error("Erro ao excluir transação:", error);
      }
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleExport = () => {
    const exportData = filteredTransactions.map(t => ({
      Data: new Date(t.timestamp).toLocaleDateString(),
      Descrição: t.description,
      Categoria: t.category,
      Valor: t.amount,
      Tipo: t.type === 'income' ? 'Receita' : 'Despesa',
      Cartão: t.isCredit ? 'Sim' : 'Não'
    }));
    exportToCSV(exportData, `Relatorio_NexFin_${new Date().toISOString().split('T')[0]}`);
  };

  const groupedTransactions: { [key: string]: any[] } = {};
  filteredTransactions.forEach(tx => {
    const date = tx.timestamp.split('T')[0];
    if (!groupedTransactions[date]) groupedTransactions[date] = [];
    groupedTransactions[date].push(tx);
  });

  return (
    <div className="min-h-screen bg-bg pb-32 flex flex-col pt-safe">
      <header className="bg-bg/80 p-6 pt-12 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md border-b border-gray-50/50">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 active:scale-95 transition-transform">
          <ChevronLeft size={24} className="text-text-sub" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter">Extrato</h1>
        <div className="flex items-center space-x-1">
          <button 
            onClick={handleExport}
            className="p-2 text-text-sub active:scale-95 transition-all outline-none"
          >
            <Download size={20} />
          </button>
          <button 
            onClick={handleRefresh}
            className={cn("p-2 text-primary active:scale-95 transition-all outline-none", isRefreshing && "animate-spin")}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </header>

      <div className="flex-1 px-5 pt-4 space-y-6">
        <div className="space-y-4">
          <div className="bg-card rounded-3xl px-6 py-4 flex items-center space-x-4 shadow-sm border border-gray-100">
            <Search size={20} className="text-gray-300" />
            <input 
              type="text" 
              placeholder="Buscar por descrição ou categoria..." 
              className="bg-transparent border-none outline-none w-full text-sm font-bold text-text-main placeholder:text-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-2">
            <FilterPill active={filter === 'all'} onClick={() => setFilter('all')} label="Todos" />
            <FilterPill active={filter === 'income'} onClick={() => setFilter('income')} label="Receitas" />
            <FilterPill active={filter === 'expense'} onClick={() => setFilter('expense')} label="Despesas" />
          </div>
        </div>

        <div className="space-y-8">
          {Object.keys(groupedTransactions).sort((a, b) => b.localeCompare(a)).map((date) => (
            <div key={date} className="space-y-3">
              <h3 className="text-[10px] font-black text-text-sub uppercase tracking-[3px] px-3">{formatRelativeDate(date)}</h3>
              <div className="space-y-2">
                {groupedTransactions[date].map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} onDelete={() => handleDelete(tx.id)} />
                ))}
              </div>
            </div>
          ))}
          {filteredTransactions.length === 0 && (
            <div className="text-center py-20 bg-gray-50/50 rounded-[32px] border-2 border-dashed border-gray-100">
               <p className="text-xs font-bold text-text-sub opacity-50 uppercase tracking-widest leading-loose">
                 Nenhuma movimentação encontrada<br/>
                 <span className="text-[10px] normal-case opacity-40">Tente ajustar seus filtros</span>
               </p>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function FilterPill({ active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
        active ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-card text-text-sub border border-gray-100"
      )}
    >
      {label}
    </button>
  );
}

function TransactionRow({ tx, onDelete }: any) {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <div className="relative group">
      <div className={cn(
        "utility-card !mb-0 flex items-center justify-between active:scale-[0.99] transition-all",
        showOptions && "translate-x-[-60px]"
      )}>
        <div className="flex items-center space-x-4">
          <div className={cn(
            "w-11 h-11 rounded-2xl flex items-center justify-center font-black text-lg shadow-sm border border-gray-100 transition-colors",
            tx.type === 'income' ? "bg-emerald-50 text-emerald-500" : "bg-white text-text-sub"
          )}>
            {tx.description?.[0] || tx.category?.[0] || '?'}
          </div>
          <div>
            <p className="font-black text-xs tracking-tight text-text-main leading-tight capitalize">{tx.description || tx.category}</p>
            <div className="flex items-center space-x-2 mt-1">
               <span className="text-[8px] font-black text-text-sub uppercase tracking-widest opacity-40">{tx.category} • {tx.timestamp ? new Date(tx.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Agora'}</span>
               {tx.isCredit && (
                 <span className="px-1 py-0.5 bg-rose-50 text-rose-500 rounded text-[5px] font-black uppercase tracking-widest border border-rose-100/50">Crédito</span>
               )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <p className={cn(
            "font-black text-xs tracking-tighter",
            tx.type === 'income' ? "text-emerald-500" : "text-text-main"
          )}>
            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
          </p>
          <button 
            onClick={() => setShowOptions(!showOptions)}
            className="text-text-sub opacity-20 hover:opacity-100 transition-opacity"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showOptions && (
          <motion.button 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onClick={onDelete}
            className="absolute right-0 top-0 bottom-0 w-14 bg-rose-500 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
          >
            <Trash2 size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

