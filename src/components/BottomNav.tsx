import { NavLink } from 'react-router-dom';
import { Home, CreditCard, BarChart3, Wallet, ScanLine, List, Settings } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BottomNav() {
  const items = [
    { icon: Home, label: 'Home', path: '/dashboard' },
    { icon: CreditCard, label: 'Cartões', path: '/credit' },
    { icon: ScanLine, label: 'Pix/Scan', path: '/scan' },
    { icon: List, label: 'Extrato', path: '/transactions' },
    { icon: Settings, label: 'Ajustes', path: '/settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100/30 flex items-center justify-around z-50 pb-2 pt-2 px-2 shadow-[0_-1px_10px_rgba(0,0,0,0.02)]">
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => 
            cn(
              "flex flex-col items-center justify-center py-2 transition-all duration-300 flex-1 relative rounded-2xl",
              isActive ? "text-primary bg-primary/5" : "text-text-sub opacity-50 hover:opacity-100"
            )
          }
        >
          {({ isActive }) => (
            <>
              <item.icon className="w-5 h-5 mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[7px] font-black uppercase tracking-wider">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
