import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Info, Plus, TrendingUp, PiggyBank, 
  Target, Sparkles, Briefcase, Key, Shield, HardDrive,
  CircuitBoard, Zap, Globe
} from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import BottomNav from '../components/BottomNav';
import { motion } from 'motion/react';

export default function SavingsScreen() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg pb-32 pt-safe">
      <header className="bg-bg/80 p-6 pt-12 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md transition-colors border-b border-transparent dark:border-white/5">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 tech-glow">
          <ChevronLeft size={24} className="text-text-sub transition-colors" />
        </button>
        <h1 className="font-black text-xl text-text-main tracking-tighter transition-colors">Investimentos</h1>
        <div className="bg-primary/10 p-2 rounded-xl text-primary transition-colors">
          <TrendingUp size={20} />
        </div>
      </header>

      <main className="p-5 space-y-8">
        {/* Total Invested */}
        <div className="bg-primary text-white rounded-[40px] p-10 shadow-2xl shadow-primary/20 text-center relative overflow-hidden group">
           <p className="text-[10px] font-black uppercase tracking-[3px] opacity-70 mb-2">Seu Patrimônio Crescendo</p>
           <p className="text-5xl font-black mb-10 tracking-tighter relative z-10">{formatCurrency(15240.22)}</p>
           <div className="flex items-center justify-center space-x-3 text-primary bg-white py-3 px-8 rounded-[18px] w-fit mx-auto shadow-2xl shadow-white/20 active:scale-95 transition-transform relative z-10">
             <div className="bg-primary/10 p-1.5 rounded-lg">
                <TrendingUp size={20} />
             </div>
             <span className="text-sm font-black tracking-tight">+ R$ 125,40 este mês</span>
           </div>
           
           <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:scale-125 transition-transform duration-1000" />
           <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl -ml-10 -mb-10" />
        </div>

        {/* Caixinhas (Vaults) */}
        <div className="space-y-4">
           <div className="flex items-center justify-between px-3">
             <h3 className="text-[10px] font-black text-text-sub uppercase tracking-[3px]">Minhas Caixinhas</h3>
             <button className="text-primary font-black text-[10px] uppercase tracking-[3px] flex items-center bg-white px-5 py-2.5 rounded-full shadow-lg shadow-black/5 border border-gray-100/50">
               Nova <Plus size={16} className="ml-2" />
             </button>
           </div>
           
           <VaultItem 
              icon={<Shield size={28} />} 
              name="Reserva de Emergência" 
              amount={12000.00} 
              goal={15000} 
              baseColor="bg-primary"
              lightColor="bg-primary/10"
              textColor="text-primary"
           />
           <VaultItem 
              icon={<Globe size={28} />} 
              name="Férias na Europa" 
              amount={3240.22} 
              goal={10000} 
              baseColor="bg-accent"
              lightColor="bg-accent/10"
              textColor="text-accent-foreground font-black"
           />
        </div>

        {/* Investment Options */}
        <div className="utility-card">
           <div className="flex justify-between items-center mb-8">
             <h3 className="text-[10px] font-black text-text-sub uppercase tracking-[3px]">Aportes Sugeridos</h3>
             <Sparkles className="text-accent" size={18} />
           </div>
           <div className="space-y-2">
             <InvestmentProduct icon="📈" name="Tesouro Direto 2029" rate="10.75% a.a." min="R$ 30,00" />
             <InvestmentProduct icon="🏙️" name="Fundo Imobiliário (FII)" rate="+8.2% em dividendos" min="R$ 10,00" />
             <InvestmentProduct icon="⚡" name="Cripto Ativos" rate="Alta Volatilidade" min="R$ 50,00" />
           </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

function VaultItem({ icon, name, amount, goal, baseColor, lightColor, textColor }: any) {
  const progress = (amount / goal) * 100;
  return (
    <div className="utility-card p-4 space-y-6 group cursor-pointer hover:border-primary/20 transition-all">
       <div className="flex items-center justify-between">
         <div className="flex items-center space-x-5">
           <div className={cn("w-16 h-16 rounded-[22px] flex items-center justify-center text-3xl shadow-xl transition-transform group-hover:scale-105", lightColor)}>
             {icon}
           </div>
           <div>
             <p className="font-black text-sm tracking-tight text-text-main">{name}</p>
             <p className="text-[10px] text-text-sub font-black uppercase tracking-widest mt-1">Meta: {formatCurrency(goal)}</p>
           </div>
         </div>
         <div className="text-right">
            <p className="font-black text-lg text-text-main tracking-tighter">{formatCurrency(amount)}</p>
            <p className={cn("text-[9px] font-black uppercase tracking-widest", textColor)}>{progress.toFixed(0)}% Concluído</p>
         </div>
       </div>
       <div className="px-1">
         <div className="w-full bg-gray-50 h-3.5 rounded-full overflow-hidden border border-gray-100/50 shadow-inner">
           <motion.div 
             initial={{ width: 0 }}
             animate={{ width: `${progress}%` }}
             className={cn("h-full shadow-[0_0_15px_rgba(0,0,0,0.1)] relative overflow-hidden", baseColor)}
           >
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
           </motion.div>
         </div>
       </div>
    </div>
  );
}

function InvestmentProduct({ icon, name, rate, min }: any) {
  return (
    <div className="flex items-center justify-between p-4 rounded-3xl hover:bg-bg transition-colors cursor-pointer group">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-card shadow-md border border-gray-100 dark:border-white/5 rounded-2xl flex items-center justify-center text-xl group-hover:scale-105 transition-all">
          {icon}
        </div>
        <div>
          <p className="font-black text-sm tracking-tight text-text-main">{name}</p>
          <p className="text-[9px] text-text-sub font-black uppercase tracking-widest leading-none mt-1">Mín: {min}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-black text-primary tracking-tight transition-colors">{rate}</p>
        <ChevronLeft className="rotate-180 inline-block text-text-sub opacity-30 ml-2" size={14} />
      </div>
    </div>
  );
}
