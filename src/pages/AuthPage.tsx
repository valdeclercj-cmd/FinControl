import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, UserPlus, LogIn, ArrowLeft, AlertCircle, User, Camera } from 'lucide-react';
import { signUp, logIn, logOut, db } from '../services/firebase';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Mia',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Shadow',
];

export default function AuthPage() {
  const [step, setStep] = useState(1); // 1: Credenciais, 2: Profile Setup
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (isLogin) {
        await logIn(email, password);
        navigate('/dashboard');
      } else {
        if (step === 1) {
          setStep(2);
          setLoading(false);
          return;
        }

        if (!name.trim()) {
          setError('Por favor, informe seu nome.');
          setLoading(false);
          return;
        }

        await signUp(email, password, name, selectedAvatar);
        await logOut();
        setIsLogin(true);
        setStep(1);
        setError(null);
        setEmail('');
        setPassword('');
        setSuccess('Cadastro realizado com sucesso! Faça login para continuar.');
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está em uso.');
      } else if (err.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('E-mail ou senha incorretos.');
      } else {
        setError('Ocorreu um erro ao cadastrar. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#830AD1] text-white flex flex-col p-6 pt-safe">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => step === 2 ? setStep(1) : navigate('/')}
        className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-10 shadow-lg"
      >
        <ArrowLeft size={18} />
      </motion.button>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
            >
              <div className="mb-10 text-center flex flex-col items-center">
                <h2 className="text-4xl font-black tracking-tight mb-2">
                  {isLogin ? 'Bem-vindo de volta' : 'Vamos começar?'}
                </h2>
                <p className="text-white/60 font-medium">
                  {isLogin ? 'Acesse suas finanças agora' : 'Sua jornada financeira começa aqui'}
                </p>
              </div>

              <form onSubmit={handleAuth} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                  <input
                    type="email"
                    placeholder="Seu e-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white/10 border-2 border-white/10 rounded-[22px] py-4 pl-12 pr-4 focus:border-white/40 outline-none transition-all placeholder:text-white/30 font-medium"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                  <input
                    type="password"
                    placeholder="Sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-white/10 border-2 border-white/10 rounded-[22px] py-4 pl-12 pr-4 focus:border-white/40 outline-none transition-all placeholder:text-white/30 font-medium"
                  />
                </div>

                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-2xl flex items-center space-x-3 text-red-200 text-sm font-bold">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="bg-emerald-500/20 border border-emerald-500/50 p-4 rounded-2xl flex items-center space-x-3 text-emerald-200 text-sm font-bold">
                    <LogIn size={18} />
                    <span>{success}</span>
                  </div>
                )}

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                  className="w-full bg-white text-[#830AD1] py-5 rounded-[22px] font-black uppercase tracking-widest text-sm shadow-xl shadow-black/10 flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-[#830AD1]/30 border-t-[#830AD1] rounded-full animate-spin" />
                  ) : (
                    <>
                      {isLogin ? <LogIn size={20} /> : <ArrowLeft className="rotate-180" size={20} />}
                      <span>{isLogin ? 'Entrar' : 'Próximo'}</span>
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
            >
              <div className="mb-10 text-center">
                <h2 className="text-4xl font-black tracking-tight mb-2 text-white">Quase lá!</h2>
                <p className="text-white/60 font-medium">Personalize seu perfil para começar</p>
              </div>

              <div className="flex flex-col items-center mb-8">
                <input 
                  type="file" 
                  id="avatar-upload" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                />
                <motion.label
                  htmlFor="avatar-upload"
                  whileTap={{ scale: 0.9 }}
                  className="relative mb-6 cursor-pointer group"
                >
                  <div className="w-24 h-24 rounded-full border-4 border-white/30 overflow-hidden bg-white/10 p-1 group-hover:border-white/50 transition-all">
                    <img src={selectedAvatar} alt="Avatar" className="w-full h-full object-cover rounded-full" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-white p-2.5 rounded-full text-primary shadow-lg border-2 border-primary/20 group-hover:scale-110 transition-transform">
                    <Camera size={14} />
                  </div>
                </motion.label>
                
                <p className="text-[10px] font-black uppercase tracking-[2px] opacity-40 mb-4">Ou escolha um avatar</p>
                
                <div className="flex space-x-3 overflow-x-auto pb-4 no-scrollbar max-w-full px-2">
                  {AVATARS.map((avatar) => (
                    <button
                      key={avatar}
                      type="button"
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`w-12 h-12 rounded-full border-2 transition-all flex-shrink-0 ${selectedAvatar === avatar ? 'border-white scale-110 shadow-lg shadow-white/20' : 'border-white/20'}`}
                    >
                      <img src={avatar} alt="Choice" className="w-full h-full rounded-full" />
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAuth} className="space-y-6">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                  <input
                    type="text"
                    placeholder="Como devemos te chamar?"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-white/10 border-2 border-white/10 rounded-[22px] py-4 pl-12 pr-4 focus:border-white/40 outline-none transition-all placeholder:text-white/30 font-medium"
                  />
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                  className="w-full bg-white text-[#830AD1] py-5 rounded-[22px] font-black uppercase tracking-widest text-sm shadow-xl shadow-black/10 flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-[#830AD1]/30 border-t-[#830AD1] rounded-full animate-spin" />
                  ) : (
                    <>
                      <UserPlus size={20} />
                      <span>Finalizar Cadastro</span>
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 text-center px-4">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setStep(1);
              setError(null);
              setSuccess(null);
            }}
            className="text-white/60 font-bold text-sm hover:text-white transition-colors"
          >
            {isLogin ? (
              <>Não tem uma conta? <span className="text-white underline decoration-white/30 underline-offset-4">Cadastre-se</span></>
            ) : (
              <>Já tem uma conta? <span className="text-white underline decoration-white/30 underline-offset-4">Faça login</span></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
