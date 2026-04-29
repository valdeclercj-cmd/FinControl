/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, auth, FirebaseUser } from './services/firebase';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import SettingsScreen from './pages/SettingsScreen';
import ScannerScreen from './pages/ScannerScreen';
import CreditCardScreen from './pages/CreditCardScreen';
import SavingsScreen from './pages/SavingsScreen';
import TransactionsScreen from './pages/TransactionsScreen';
import AnalyticsScreen from './pages/AnalyticsScreen';
import FixedExpensesScreen from './pages/FixedExpensesScreen';
import VaultScreen from './pages/VaultScreen';
import AIChatScreen from './pages/AIChatScreen';
import BudgetsScreen from './pages/BudgetsScreen';
import AchievementsScreen from './pages/AchievementsScreen';
import SubscriptionsScreen from './pages/SubscriptionsScreen';
import { ThemeProvider } from './context/ThemeContext';
import LockScreen from './components/LockScreen';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './services/firebase';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [shouldLock, setShouldLock] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      
      if (u) {
        // Verifica se o usuário ativou o bloqueio de app
        const unsubUser = onSnapshot(doc(db, 'users', u.uid), (doc) => {
          const data = doc.data();
          if (data?.appLocked) {
            setShouldLock(true);
            setIsLocked(true);
          } else {
            setShouldLock(false);
            setIsLocked(false);
          }
        });
        return () => unsubUser();
      }
    });

    return () => unsubscribeAuth();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#830AD1]">
        <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mb-4" />
        <p className="text-white font-bold tracking-widest text-xs uppercase animate-pulse">Carregando NexFin...</p>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <Router>
        {isLocked && <LockScreen onUnlock={() => setIsLocked(false)} />}
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
          <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard /> : <Navigate to="/" />} 
          />
          <Route 
            path="/settings" 
            element={user ? <SettingsScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/scan" 
            element={user ? <ScannerScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/credit" 
            element={user ? <CreditCardScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/savings" 
            element={user ? <VaultScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/vault" 
            element={user ? <VaultScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/fixed" 
            element={user ? <FixedExpensesScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/transactions" 
            element={user ? <TransactionsScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/analytics" 
            element={user ? <AnalyticsScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/ai" 
            element={user ? <AIChatScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/budgets" 
            element={user ? <BudgetsScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/achievements" 
            element={user ? <AchievementsScreen /> : <Navigate to="/" />} 
          />
          <Route 
            path="/subscriptions" 
            element={user ? <SubscriptionsScreen /> : <Navigate to="/" />} 
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

