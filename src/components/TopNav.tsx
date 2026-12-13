import React from 'react';
import { BookOpen, Compass, Gauge, Sparkles } from 'lucide-react';
import type { AppMode } from '../types/eldenRing';

interface TopNavProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const MODES: Array<{
  id: AppMode;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'wiki', label: 'Wiki Search', shortLabel: 'Wiki', icon: BookOpen },
  { id: 'advisor', label: 'Battle Advisor', shortLabel: 'Advisor', icon: Compass },
  { id: 'rater', label: 'Build Rater', shortLabel: 'Rater', icon: Gauge },
];

export function TopNav({ activeMode, onModeChange }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#232b3d] bg-[#0a0d14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand mark */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4af37]/45 bg-gradient-to-br from-[#2a2312] to-[#131722] shadow-[0_0_20px_rgba(212,175,55,0.16)]">
            <Sparkles size={18} className="text-[#e8c96b]" />
          </div>
          <div>
            <h1 className="font-display text-base font-semibold leading-tight text-[#f1da93] sm:text-lg">
              Gracebound
            </h1>
            <p className="text-[11px] font-medium tracking-wide text-slate-400">
              Elden Ring Guide &amp; Build Companion
            </p>
          </div>
        </div>

        {/* 3-Mode Segmented Mode Switcher */}
        <nav
          aria-label="Primary application modes"
          role="tablist"
          className="grid grid-cols-3 rounded-xl border border-[#262f42] bg-[#10141e] p-1 shadow-inner shadow-black/40 lg:w-auto lg:min-w-[460px]"
        >
          {MODES.map((mode) => {
            const Icon = mode.icon;
            const active = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(mode.id)}
                className={`flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-gradient-to-b from-[#d4af37]/25 to-[#b59125]/15 text-[#f7e19c] shadow-[inset_0_0_0_1px_rgba(212,175,55,0.45)]'
                    : 'text-slate-400 hover:bg-[#192030] hover:text-slate-200'
                }`}
              >
                <Icon size={15} className={active ? 'text-[#e8c96b]' : 'text-slate-400'} />
                <span className="hidden sm:inline">{mode.label}</span>
                <span className="sm:hidden">{mode.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Subtle balance spacer on desktop for visual symmetry */}
        <div className="hidden items-center gap-2 lg:flex">
          <span className="rounded-full border border-[#d4af37]/25 bg-[#151822] px-3 py-1 text-[11px] font-medium tracking-wide text-[#d7be72]">
            The Lands Between
          </span>
        </div>
      </div>
    </header>
  );
}
