import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, Gauge, Menu, Sparkles, X } from 'lucide-react';
import type { AppMode } from '../types/eldenRing';

interface TopNavProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const MODES: Array<{
  id: AppMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  {
    id: 'wiki',
    label: 'Wiki Search',
    description: 'Browse bosses, armaments, talismans & items',
    icon: BookOpen,
  },
  {
    id: 'advisor',
    label: 'Battle Advisor',
    description: 'Stat allocations, boss matchups & tactical map',
    icon: Compass,
  },
  {
    id: 'rater',
    label: 'Build Rater',
    description: 'Soft-cap audit, weapon checks & auto-optimizer',
    icon: Gauge,
  },
];

export function TopNav({ activeMode, onModeChange }: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const activeModeObj = MODES.find((m) => m.id === activeMode) ?? MODES[0];

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelectMode = (mode: AppMode) => {
    onModeChange(mode);
    setMenuOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-[1000] border-b border-[#c5a059]/25 bg-[#0d0c0a] shadow-[0_6px_22px_rgba(0,0,0,0.55)] supports-[backdrop-filter]:bg-[#0d0c0a]/95 supports-[backdrop-filter]:backdrop-blur-md"
    >
      <div className="er-header-inner mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 md:py-3">
        {/* Brand mark */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#c5a059]/40 bg-[#1a1714]">
            <Sparkles size={16} className="text-[#dfc07b]" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-base font-semibold leading-tight text-[#ead5a1] sm:text-lg">
              Gracebound
            </h1>
            <p className="er-brand-subtitle truncate text-[11px] font-medium tracking-wide text-[#9d9384]">
              Elden Ring Guide &amp; Build Companion
            </p>
          </div>
        </div>

        {/* Desktop & Tablet (>= 768px) Segmented Mode Switcher */}
        <nav
          aria-label="Primary application modes"
          role="tablist"
          className="hidden items-center gap-1 rounded-md border border-[#c5a059]/20 bg-[#13110f] p-1 md:grid md:min-w-[430px] md:grid-cols-3"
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
                onClick={() => handleSelectMode(mode.id)}
                className={`flex items-center justify-center gap-2 rounded px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-[#231e17] text-[#f0dca8] shadow-[inset_0_0_0_1px_rgba(197,160,89,0.45)]'
                    : 'text-[#a3998b] hover:bg-[#1a1714] hover:text-[#efe8db]'
                }`}
              >
                <Icon size={15} className={active ? 'text-[#dfc07b]' : 'text-[#8c8274]'} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Subtle desktop region label */}
        <div className="hidden items-center lg:flex">
          <span className="font-display border-l border-[#c5a059]/25 pl-3 text-[11px] uppercase tracking-[0.14em] text-[#b49b69]">
            The Lands Between
          </span>
        </div>

        {/* Mobile (< 768px) Active Pill + Accessible Hamburger Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <span className="truncate rounded border border-[#c5a059]/25 bg-[#1a1714] px-2.5 py-1 text-[11px] font-semibold text-[#e6cd94]">
            {activeModeObj.label}
          </span>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition ${
              menuOpen
                ? 'border-[#c5a059]/60 bg-[#241f18] text-[#f0dca8]'
                : 'border-[#c5a059]/25 bg-[#151310] text-[#dfd6c7] hover:border-[#c5a059]/45 hover:text-[#f0dca8]'
            }`}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Overlay Drawer (< 768px) */}
      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-x-0 top-full z-[990] h-[100vh] bg-black/65 backdrop-blur-[2px] md:hidden"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation menu"
            className="er-mobile-drawer absolute inset-x-0 top-full z-[1000] border-b border-t border-[#c5a059]/25 bg-[#13110f] px-4 py-3 shadow-2xl shadow-black/90 md:hidden"
          >
            <div className="divide-y divide-[#c5a059]/12">
              {MODES.map((mode) => {
                const Icon = mode.icon;
                const active = activeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleSelectMode(mode.id)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition first:rounded-t-md last:rounded-b-md ${
                      active
                        ? 'bg-[#221d16] text-[#f2dfa9]'
                        : 'text-[#d8cfc0] hover:bg-[#1a1714] hover:text-[#f2dfa9]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Icon
                        size={18}
                        className={active ? 'shrink-0 text-[#dfc07b]' : 'shrink-0 text-[#8f8577]'}
                      />
                      <div className="min-w-0">
                        <div className="font-display text-sm font-semibold leading-tight">
                          {mode.label}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#9b9183]">
                          {mode.description}
                        </div>
                      </div>
                    </div>
                    {active && (
                      <span className="shrink-0 rounded border border-[#c5a059]/45 bg-[#2d261c] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#e6cd94]">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
