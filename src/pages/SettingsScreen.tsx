import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Palette, Bell, Shield, LogOut, ArrowLeft, 
  HelpCircle, ChevronRight, Lock, Moon, Sun, Monitor,
  Info, Sparkles, Check, Globe, DollarSign, Camera, X, Save
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth, db, logOut as firebaseLogOut } from '../services/firebase';
import { updateProfile } from 'firebase/auth';
import { useAppTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { doc, updateDoc, onSnapshot, setDoc } from 'firebase/firestore';
import BottomNav from '../components/BottomNav';
import { cn } from '../lib/utils';

export default function SettingsScreen() {
  const navigate = useNavigate();
  const { theme, setTheme, language, setLanguage, currency, setCurrency } = useAppTheme();
  const { t } = useTranslation();
  const user = auth.currentUser;
  const [userData, setUserData] = useState<any>(null);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      const data = doc.data();
      setUserData(data);
      if (data) {
        setNewName(data.displayName || user.displayName || '');
        setNewAvatar(data.photoURL || user.photoURL || '');
      }
    });
    return () => unsub();
  }, [user]);

  const handleUpdateProfile = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    setIsSaving(true);
    try {
      await updateProfile(currentUser, {
        displayName: newName,
        photoURL: newAvatar
      });
      await setDoc(doc(db, 'users', currentUser.uid), {
        displayName: newName,
        photoURL: newAvatar,
        email: currentUser.email
      }, { merge: true });
      setShowEditProfile(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Erro ao atualizar perfil. Verifique sua conexão.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleLock = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      await setDoc(doc(db, 'users', currentUser.uid), {
        appLocked: !userData?.appLocked
      }, { merge: true });
    } catch (error) {
      console.error("Error toggling lock:", error);
    }
  };

  const handleToggleBiometrics = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      await setDoc(doc(db, 'users', currentUser.uid), {
        biometricsEnabled: !userData?.biometricsEnabled
      }, { merge: true });
    } catch (error) {
      console.error("Error toggling biometrics:", error);
    }
  };

  const handleUpgrade = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      await setDoc(doc(db, 'users', currentUser.uid), {
        isPro: true
      }, { merge: true });
      if (navigator.vibrate) navigator.vibrate([20, 50, 20]);
      alert("Parabéns! Você agora é PRO.");
    } catch (error) {
      console.error("Error upgrading:", error);
    }
  };

  const themes = [
    { id: 'default', label: 'Nu Purple', color: 'bg-[#7B61FF]' },
    { id: 'ocean', label: 'Blue Ocean', color: 'bg-[#0ea5e9]' },
    { id: 'emerald', label: 'Emerald', color: 'bg-[#10B981]' },
    { id: 'sunset', label: 'Sunset', color: 'bg-[#F59E0B]' },
    { id: 'dark', label: 'Deep Dark', color: 'bg-[#1E293B]' },
    { id: 'midnight', label: 'Midnight', color: 'bg-[#020617]' },
    { id: 'eco', label: 'Eco Green', color: 'bg-[#059669]' },
    { id: 'neon', label: 'Neon Black', color: 'bg-[#39FF14]' },
    { id: 'neo', label: 'Neo Bold', color: 'bg-[#FFDE03]' },
    { id: 'glass', label: 'Glass Lab', color: 'bg-[#FF0080]' },
  ];

  return (
    <div className="min-h-screen bg-bg pb-32 transition-colors duration-500">
      <header className="px-8 pt-16 pb-8 flex items-center space-x-4">
        <button 
          onClick={() => navigate('/dashboard')}
          className="w-10 h-10 bg-card rounded-full flex items-center justify-center shadow-soft-sm text-text-sub active:scale-95 transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-2xl font-black tracking-tight text-text-main">{t('settings.title')}</h1>
      </header>

      <main className="px-6 space-y-6">
        {/* Upgrade to PRO Banner */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={!userData?.isPro ? handleUpgrade : undefined}
          className={cn(
            "p-6 rounded-[32px] text-white shadow-xl relative overflow-hidden group cursor-pointer transition-all",
            userData?.isPro ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-200" : "bg-gradient-to-br from-bold via-primary to-indigo-600 shadow-bold/20"
          )}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-110 transition-transform duration-700" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                 <div className="px-2 py-0.5 bg-white/20 rounded text-[8px] font-black uppercase tracking-widest">
                   {userData?.isPro ? 'Ativo' : 'Premium'}
                 </div>
              </div>
              <h3 className="text-xl font-black">{userData?.isPro ? 'Você é PRO' : 'NexFin Pro'}</h3>
              <p className="text-[10px] font-medium opacity-80 max-w-[150px]">
                {userData?.isPro 
                  ? 'Obrigado por apoiar nosso desenvolvimento!' 
                  : 'Libere bank sync, temas ilimitados e relatórios avançados.'}
              </p>
            </div>
            {!userData?.isPro && (
              <button className="px-4 py-2 bg-white text-bold rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">Assinar</button>
            )}
          </div>
        </motion.div>

        {/* Profile Card */}
        <div className="flex flex-col items-center py-6">
          <motion.div 
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowEditProfile(true)}
            className="relative"
          >
            <div className="w-24 h-24 rounded-full border-2 border-primary/10 overflow-hidden bg-primary/5 shadow-xl">
              {userData?.photoURL || user?.photoURL ? (
                <img src={userData?.photoURL || user?.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-primary font-black text-2xl uppercase">
                  {userData?.displayName?.[0] || user?.displayName?.[0] || 'U'}
                </div>
              )}
            </div>
            <div className="absolute bottom-0 right-0 bg-primary p-1.5 rounded-full text-white shadow-lg border-2 border-bg">
              <Camera size={12} />
            </div>
          </motion.div>
          <div className="text-center mt-4">
            <h2 className="text-xl font-black text-text-main tracking-tight">{userData?.displayName || user?.displayName || 'User'}</h2>
            <p className="text-[10px] font-bold text-text-sub opacity-40 tracking-[2px] uppercase mt-1">{user?.email}</p>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-6">
          <div>
            <SectionTitle>{t('settings.preferences')}</SectionTitle>
            <div className="divide-y divide-gray-100/50">
              <SettingsItem 
                icon={<Palette size={18} className="text-purple-500" />} 
                label={t('settings.theme')} 
                value={themes.find(t => t.id === theme)?.label}
                onClick={() => setShowThemePicker(true)} 
              />
              <SettingsItem 
                icon={<Globe size={18} className="text-blue-500" />} 
                label={t('settings.language')} 
                value={language === 'en' ? 'English' : 'Português (BR)'}
                onClick={async () => {
                  const nextLang = language === 'en' ? 'pt-BR' : 'en';
                  setLanguage(nextLang as any);
                  if (user) await updateDoc(doc(db, 'users', user.uid), { language: nextLang });
                }} 
              />
              <SettingsItem 
                icon={<DollarSign size={18} className="text-emerald-500" />} 
                label={t('settings.currency')} 
                value={currency || 'BRL (R$)'}
                onClick={async () => {
                   const currencies = ['BRL (R$)', 'USD ($)', 'EUR (€)'];
                   const currentIdx = currencies.indexOf(currency || 'BRL (R$)');
                   const nextIdx = (currentIdx + 1) % currencies.length;
                   const nextCurr = currencies[nextIdx];
                   setCurrency(nextCurr);
                   if (user) await updateDoc(doc(db, 'users', user.uid), { currency: nextCurr });
                }} 
              />
              <SettingsItem 
                icon={<Moon size={18} className="text-indigo-500" />} 
                label={t('settings.darkMode')} 
                isToggle 
                isActive={theme === 'dark' || theme === 'midnight'}
                onClick={() => setTheme(theme === 'dark' ? 'default' : 'dark')}
              />
            </div>
          </div>

          <div>
            <SectionTitle>{t('settings.security')}</SectionTitle>
            <div className="divide-y divide-gray-100/50">
              <SettingsItem 
                icon={<Lock size={18} className="text-amber-500" />} 
                label={t('settings.appLock')} 
                isToggle
                isActive={userData?.appLocked}
                onClick={handleToggleLock}
              />
              <SettingsItem 
                icon={<Shield size={18} className="text-emerald-500" />} 
                label={t('settings.biometrics')} 
                isToggle
                isActive={userData?.biometricsEnabled}
                onClick={handleToggleBiometrics}
              />
            </div>
          </div>

          <div>
            <SectionTitle>Sobre</SectionTitle>
            <div className="divide-y divide-gray-100/50">
              <SettingsItem 
                icon={<HelpCircle size={18} className="text-sky-500" />} 
                label="Central de Ajuda" 
                onClick={() => {}} 
              />
              <SettingsItem 
                icon={<Sparkles size={18} className="text-pink-500" />} 
                label="Novidades v2.4.0" 
                onClick={() => {}} 
              />
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={() => firebaseLogOut()}
              className="w-full flex items-center justify-center space-x-3 p-5 rounded-[22px] bg-rose-50 text-rose-500 font-black uppercase tracking-widest text-xs active:bg-rose-100 transition-colors"
            >
              <LogOut size={18} />
              <span>{t('settings.logout')}</span>
            </button>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showEditProfile && (
           <>
              <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 onClick={() => setShowEditProfile(false)}
                 className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
              />
              <motion.div 
                 initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                 className="fixed bottom-0 left-0 right-0 bg-card rounded-t-[40px] z-[110] p-10 pb-16 shadow-2xl"
              >
                 <div className="flex flex-col items-center">
                    <h3 className="text-xl font-black mb-8">{t('settings.editProfile')}</h3>
                    
                    <div className="relative mb-8">
                       <label htmlFor="avatar-settings" className="cursor-pointer block">
                          <div className="w-24 h-24 rounded-full border-4 border-primary/20 overflow-hidden bg-primary/5 flex items-center justify-center">
                             {newAvatar ? (
                                <img src={newAvatar} alt="New" className="w-full h-full object-cover" />
                             ) : (
                                <User className="text-primary opacity-20" size={40} />
                             )}
                          </div>
                          <div className="absolute -bottom-1 -right-1 bg-primary p-2 rounded-full text-white shadow-lg">
                             <Camera size={14} />
                          </div>
                       </label>
                       <input type="file" id="avatar-settings" className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </div>

                    <div className="w-full space-y-4 mb-8">
                       <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-text-sub opacity-50 ml-4 mb-1">{t('settings.save')}</p>
                          <input 
                            type="text" 
                            value={newName} 
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="..."
                            className="w-full h-14 bg-gray-50 rounded-2xl px-6 font-bold outline-none border border-transparent focus:border-primary/20 transition-all neumorphic-inset"
                          />
                       </div>
                    </div>

                    <div className="flex space-x-3 w-full">
                       <button 
                          onClick={() => setShowEditProfile(false)}
                          className="flex-1 py-4 bg-gray-100 rounded-2xl font-black text-xs uppercase tracking-widest text-text-sub"
                       >
                          {t('settings.cancel')}
                       </button>
                       <button 
                          onClick={handleUpdateProfile}
                          disabled={isSaving}
                          className="flex-1 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center justify-center space-x-2"
                       >
                          {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
                          <span>{t('settings.save')}</span>
                       </button>
                    </div>
                 </div>
              </motion.div>
           </>
        )}

        {showThemePicker && (
          <>
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setShowThemePicker(false)}
               className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
            />
            <motion.div 
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               className="fixed bottom-0 left-0 right-0 bg-card rounded-t-[40px] z-[110] p-10 pb-16 shadow-2xl max-h-[80vh] overflow-y-auto no-scrollbar"
            >
              <h3 className="text-2xl font-black tracking-tight mb-8 text-text-main text-center">Temas Exclusivos</h3>
              <div className="grid grid-cols-1 gap-3">
                {themes.map((t) => (
                  <button 
                    key={t.id} 
                    onClick={() => { setTheme(t.id as any); setShowThemePicker(false); }}
                    className={cn(
                      "flex items-center justify-between p-5 rounded-[22px] border-2 transition-all",
                      theme === t.id ? "border-primary bg-primary/5" : "border-transparent bg-white/40"
                    )}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={cn("w-12 h-12 rounded-2xl shadow-lg", t.color)} />
                      <div className="text-left">
                        <span className="font-black text-text-main block">{t.label}</span>
                        <span className="text-[10px] font-bold text-text-sub opacity-60 uppercase tracking-widest">Estilo Visual Único</span>
                      </div>
                    </div>
                    {theme === t.id && (
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white">
                        <Check size={14} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}

function SectionTitle({ children }: any) {
  return (
    <h3 className="text-[10px] font-black uppercase tracking-[3px] text-text-sub px-2 mb-4 opacity-50">
      {children}
    </h3>
  );
}

function SettingsItem({ icon, label, value, isToggle, isActive, onClick, disabled }: any) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full py-4 flex items-center justify-between active:opacity-60 transition-opacity",
        disabled && "opacity-40 grayscale pointer-events-none"
      )}
    >
      <div className="flex items-center space-x-4">
        <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center shadow-sm">
          {React.cloneElement(icon as React.ReactElement, { size: 18 })}
        </div>
        <div className="text-left">
          <span className="text-[13px] font-black text-text-main block leading-tight">{label}</span>
          {value && <span className="text-[10px] font-bold text-primary opacity-60 uppercase tracking-widest">{value}</span>}
        </div>
      </div>
      
      {isToggle ? (
        <div className={cn(
          "w-9 h-5 rounded-full transition-colors relative flex items-center px-0.5",
          isActive ? "bg-primary" : "bg-gray-200"
        )}>
          <div className={cn(
            "w-4 h-4 bg-white rounded-full shadow-md transition-transform",
            isActive ? "translate-x-4" : "translate-x-0"
          )} />
        </div>
      ) : (
        <ChevronRight size={16} className="text-text-sub opacity-20" />
      )}
    </button>
  );
}
