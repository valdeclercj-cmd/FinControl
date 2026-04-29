import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Sparkles, User, Bot, Trash2 } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import { useAppTheme } from '../context/ThemeContext';
import { auth, db } from '../services/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { getFinancialChatResponse } from '../services/aiService';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export default function AIChatScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language } = useAppTheme();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [financialContext, setFinancialContext] = useState<any>({ transactions: [], accounts: [] });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    
    // Fetch transactions and accounts for AI context
    const unsubTransactions = onSnapshot(query(collection(db, 'transactions'), where('userId', '==', user.uid)), (snap) => {
      setFinancialContext((prev: any) => ({ ...prev, transactions: snap.docs.map(doc => doc.data()) }));
    });

    const unsubAccounts = onSnapshot(query(collection(db, 'accounts'), where('userId', '==', user.uid)), (snap) => {
      setFinancialContext((prev: any) => ({ ...prev, accounts: snap.docs.map(doc => doc.data()) }));
    });

    return () => {
      unsubTransactions();
      unsubAccounts();
    };
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await getFinancialChatResponse(
        input, 
        messages.slice(-5), // Send last 5 messages for context
        { ...financialContext, user }
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || '...',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Haptic Feedback simulation
      if (navigator.vibrate) navigator.vibrate(10);
    } catch (error) {
       console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm(language === 'en' ? 'Clear chat history?' : 'Limpar histórico do chat?')) {
      setMessages([]);
    }
  };

  const QUICK_PROMPTS = [
    { icon: '📊', text: 'Resumo do mês', prompt: 'Me dê um resumo detalhado dos meus gastos e ganhos deste mês.' },
    { icon: '💡', text: 'Dicas de economia', prompt: 'Baseado no meu perfil, como posso economizar R$ 500 no próximo mês?' },
    { icon: '🚀', text: 'Planejar viagem', prompt: 'Quero planejar uma viagem de R$ 5.000 para daqui a 6 meses. Como devo me organizar?' },
    { icon: '⚖️', text: 'Comparar meses', prompt: 'Como meus gastos com alimentação mudaram em relação ao mês anterior?' }
  ];

  const sendPrompt = (p: string) => {
    setInput(p);
    setTimeout(() => handleSend(), 100);
  };

  return (
    <div className="h-screen bg-bg flex flex-col pt-safe overflow-hidden font-sans">
      <header className="p-6 flex items-center justify-between border-b border-gray-50 bg-white/80 backdrop-blur-md z-10">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 -ml-2 active:scale-95 transition-transform">
            <ArrowLeft size={24} className="text-text-sub" />
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <Sparkles size={20} className="animate-pulse" />
            </div>
            <div>
              <h1 className="font-black text-lg text-text-main leading-none">FinAI</h1>
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1">Online</p>
            </div>
          </div>
        </div>
        <button onClick={clearChat} className="p-2 text-text-sub opacity-50 hover:opacity-100 transition-opacity">
          <Trash2 size={20} />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
        {messages.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center space-y-4 py-20"
          >
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary mb-2">
              <Sparkles size={40} />
            </div>
            <h2 className="text-xl font-black text-text-main tracking-tight">{t('ai.title')}</h2>
            <p className="text-sm text-text-sub max-w-[280px] leading-relaxed">
              {t('ai.intro')}
            </p>
            <div className="grid grid-cols-1 gap-2 w-full pt-6">
               {[
                 language === 'en' ? 'How much did I spend today?' : 'Quanto eu gastei hoje?',
                 language === 'en' ? 'Give me a summary of my account' : 'Dê um resumo da minha conta',
                 language === 'en' ? 'How can I save more?' : 'Como posso economizar mais?'
               ].map((tip, i) => (
                 <button 
                  key={i}
                  onClick={() => setInput(tip)}
                  className="bg-white border border-gray-100 p-4 rounded-2xl text-xs font-bold text-text-sub hover:border-primary/20 hover:bg-primary/5 transition-all text-left flex items-center justify-between group"
                 >
                   {tip}
                   <Sparkles size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                 </button>
               ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={cn(
                "flex w-full",
                message.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                message.role === 'user' 
                  ? "bg-primary text-white rounded-tr-none" 
                  : "bg-white text-text-main rounded-tl-none border border-gray-50"
              )}>
                <div className="flex items-center space-x-2 mb-2 opacity-60">
                   {message.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                   <span className="text-[10px] font-black uppercase tracking-widest">
                     {message.role === 'user' ? 'Você' : 'FinAI'}
                   </span>
                </div>
                <p className={cn(message.role === 'user' ? 'font-medium' : 'font-normal')}>
                  {message.text}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-white border border-gray-50 p-4 rounded-2xl rounded-tl-none flex space-x-2">
              <div className="w-2 h-2 bg-primary/20 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-primary/20 rounded-full animate-bounce delay-100" />
              <div className="w-2 h-2 bg-primary/20 rounded-full animate-bounce delay-200" />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-6 bg-white border-t border-gray-50">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t('ai.placeholder')}
            className="w-full h-14 bg-gray-50 rounded-2xl pl-6 pr-14 outline-none border border-transparent focus:border-primary/20 transition-all font-bold text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-lg shadow-primary/20"
          >
            <Send size={18} />
          </button>
        </div>
      </footer>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
