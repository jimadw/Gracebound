import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Compass,
  ExternalLink,
  Gauge,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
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

interface CompanionWorld {
  id: string;
  name: string;
  subtitle: string;
  href?: string;
  status: 'live' | 'soon';
}

const COMPANION_WORLDS: CompanionWorld[] = [
  {
    id: 'shellbound',
    name: 'Shellbound',
    subtitle: 'Hollow Knight',
    href: 'https://jimadw.github.io/Shellbound/',
    status: 'live',
  },
  {
    id: 'guiltbound',
    name: 'Guiltbound',
    subtitle: 'Blasphemous 1 & 2',
    href: 'https://jimadw.github.io/Guiltbound/',
    status: 'live',
  },
  {
    id: 'soulbound',
    name: 'Soulbound',
    subtitle: 'Dark Souls Trilogy',
    href: 'https://jimadw.github.io/Soulbound/',
    status: 'live',
  },
];

export function TopNav({ activeMode, onModeChange }: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [worldMenuOpen, setWorldMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const worldMenuRef = useRef<HTMLDivElement>(null);

  const activeModeObj = MODES.find((m) => m.id === activeMode) ?? MODES[0];

  useEffect(() => {
    if (!menuOpen && !worldMenuOpen) return;

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (menuOpen && headerRef.current && !headerRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (worldMenuOpen && worldMenuRef.current && !worldMenuRef.current.contains(target)) {
        setWorldMenuOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setWorldMenuOpen(false);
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
  }, [menuOpen, worldMenuOpen]);

  const handleSelectMode = (mode: AppMode) => {
    onModeChange(mode);
    setMenuOpen(false);
    setWorldMenuOpen(false);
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

        {/* Minimalist Editorial World-Switcher Dropdown (Desktop) */}
        <div ref={worldMenuRef} className="relative hidden items-center lg:flex">
          <button
            type="button"
            aria-expanded={worldMenuOpen}
            aria-haspopup="menu"
            aria-label="Switch companion world (Current: The Lands Between)"
            onClick={() => setWorldMenuOpen((prev) => !prev)}
            className={`font-display inline-flex cursor-pointer items-center gap-1.5 border-l border-[#c5a059]/25 bg-transparent py-1 pl-3 text-[11px] uppercase tracking-[0.14em] transition-colors focus:outline-none ${
              worldMenuOpen
                ? 'text-[#ead5a1]'
                : 'text-[#b49b69] hover:text-[#ead5a1]'
            }`}
          >
            <span>The Lands Between</span>
            <ChevronDown
              size={12}
              className={`shrink-0 transition-transform duration-150 ${
                worldMenuOpen ? 'rotate-180 text-[#ead5a1]' : 'opacity-80'
              }`}
            />
          </button>

          {worldMenuOpen && (
            <div
              role="menu"
              aria-label="Companion worlds"
              className="er-dropdown-menu absolute right-0 top-full z-[1010] mt-2.5 w-72 rounded-md border border-[#c5a059]/35 bg-[#13110f] p-1.5 shadow-2xl shadow-black/90"
            >
              <div className="border-b border-[#c5a059]/15 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8f8577]">
                Companion Worlds
              </div>
              <div className="mt-1 space-y-0.5">
                {COMPANION_WORLDS.map((world) =>
                  world.status === 'live' && world.href ? (
                    <a
                      key={world.id}
                      href={world.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setWorldMenuOpen(false)}
                      className="group flex cursor-pointer items-center justify-between gap-3 rounded px-2.5 py-2 text-left transition hover:bg-[#1f1a14]"
                    >
                      <div className="min-w-0">
                        <div className="font-display flex items-center gap-1.5 text-xs font-semibold text-[#efe8db] group-hover:text-[#f2dfa9]">
                          <span className="truncate">{world.name}</span>
                          <ExternalLink
                            size={11}
                            className="shrink-0 text-[#8f8577] transition-colors group-hover:text-[#dfc07b]"
                          />
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#9b9183]">
                          {world.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-emerald-500/35 bg-emerald-950/40 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        Live
                      </span>
                    </a>
                  ) : (
                    <button
                      key={world.id}
                      type="button"
                      disabled
                      aria-disabled="true"
                      role="menuitem"
                      className="flex w-full cursor-not-allowed items-center justify-between gap-3 rounded px-2.5 py-2 text-left opacity-60"
                    >
                      <div className="min-w-0">
                        <div className="font-display truncate text-xs font-semibold text-[#cfc5b5]">
                          {world.name}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#787064]">
                          {world.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-[#c5a059]/20 bg-[#1a1714] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#8f8577]">
                        Coming Soon
                      </span>
                    </button>
                  )
                )}
              </div>
            </div>
          )}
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

            {/* Companion World Switcher inside Mobile Drawer */}
            <div className="mt-3 border-t border-[#c5a059]/20 pt-3">
              <div className="font-display px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#b49b69]">
                The Lands Between · Switch World
              </div>
              <div className="divide-y divide-[#c5a059]/10">
                {COMPANION_WORLDS.map((world) =>
                  world.status === 'live' && world.href ? (
                    <a
                      key={world.id}
                      href={world.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded px-3 py-2 text-left transition hover:bg-[#1a1714]"
                    >
                      <div className="min-w-0">
                        <div className="font-display flex items-center gap-1.5 text-xs font-semibold text-[#efe8db]">
                          <span className="truncate">{world.name}</span>
                          <ExternalLink size={11} className="shrink-0 text-[#dfc07b]" />
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#9b9183]">
                          {world.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-emerald-500/35 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        Live
                      </span>
                    </a>
                  ) : (
                    <button
                      key={world.id}
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="flex min-h-[44px] w-full cursor-not-allowed items-center justify-between gap-3 rounded px-3 py-2 text-left opacity-60"
                    >
                      <div className="min-w-0">
                        <div className="font-display truncate text-xs font-semibold text-[#cfc5b5]">
                          {world.name}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#787064]">
                          {world.subtitle}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-[#c5a059]/20 bg-[#1a1714] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#8f8577]">
                        Coming Soon
                      </span>
                    </button>
                  )
                )}
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
