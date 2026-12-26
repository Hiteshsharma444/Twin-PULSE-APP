import React from 'react';
import { BedDouble, Activity, Box, Syringe, Sparkles } from 'lucide-react';

export type AppTab = 'beds' | 'monitor' | 'twin' | 'infuse' | 'ai';

interface AppBottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
}

export const AppBottomNav: React.FC<AppBottomNavProps> = ({ activeTab, onChangeTab }) => {
  const tabs: { id: AppTab; label: string; icon: React.ElementType }[] = [
    { id: 'beds', label: 'Beds', icon: BedDouble },
    { id: 'monitor', label: 'Monitor', icon: Activity },
    { id: 'twin', label: '3D Twin', icon: Box },
    { id: 'infuse', label: 'Infuse', icon: Syringe },
    { id: 'ai', label: 'AI Risk', icon: Sparkles },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-[#090d16]/95 backdrop-blur-xl border-t border-white/10 px-1 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 flex-1 py-1.5 rounded-xl transition-all ${
                isActive ? 'text-cyan-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] font-medium tracking-wide">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
