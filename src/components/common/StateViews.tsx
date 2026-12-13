import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Package,
  RefreshCw,
  Search,
  Shield,
  Skull,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import type { ApiWeapon, ConcreteWikiCategory } from '../../types/eldenRing';
import { parseWeaponScaling } from '../../engine/eldenRingMechanics';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  sublabel?: string;
  badge?: string;
}

export function CustomSelect<T extends string = string>({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
}: {
  id?: string;
  label?: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setFocusedIndex(idx >= 0 ? idx : 0);
    }
  }, [open, options, value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setFocusedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setFocusedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (open && focusedIndex >= 0 && options[focusedIndex]) {
        e.preventDefault();
        onChange(options[focusedIndex].value);
        setOpen(false);
      }
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400"
        >
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border bg-[#10141d] px-3.5 py-2.5 text-left text-sm text-slate-100 transition focus:outline-none disabled:opacity-55 ${
          open
            ? 'border-[#d4af37]/75 ring-2 ring-[#d4af37]/20'
            : 'border-[#2a3347] hover:border-[#d4af37]/50'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-slate-100">
            {selectedOption?.label ?? 'Select...'}
          </span>
          {selectedOption?.badge && (
            <span className="font-mono-num shrink-0 rounded-md border border-[#d4af37]/30 bg-[#1e1a12] px-1.5 py-0.5 text-[10px] font-semibold text-[#efd077]">
              {selectedOption.badge}
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform ${
            open ? 'rotate-180 text-[#e8c96b]' : 'text-slate-400'
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 z-40 mt-2 max-h-72 overflow-y-auto rounded-xl border border-[#2f3a52] bg-[#121722] p-1.5 shadow-2xl shadow-black/80"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isFocused = idx === focusedIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setFocusedIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left transition ${
                  isSelected
                    ? 'bg-[#d4af37]/18 text-[#f7e19c] shadow-[inset_0_0_0_1px_rgba(212,175,55,0.38)]'
                    : isFocused
                      ? 'bg-[#1c2334] text-[#f3d988]'
                      : 'text-slate-200 hover:bg-[#1b2232] hover:text-[#f3d988]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold sm:text-sm">{opt.label}</span>
                    {opt.badge && (
                      <span className="font-mono-num shrink-0 rounded bg-[#0c1018] px-1.5 py-0.5 text-[10px] font-medium text-[#e5c158]">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  {opt.sublabel && (
                    <div className="mt-0.5 truncate text-[11px] text-slate-400">{opt.sublabel}</div>
                  )}
                </div>
                {isSelected && <Check size={14} className="shrink-0 text-[#e8c96b]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const FALLBACK_STYLES: Record<
  ConcreteWikiCategory,
  {
    label: string;
    gradient: string;
    ring: string;
    iconColor: string;
    Icon: typeof Skull;
  }
> = {
  bosses: {
    label: 'Boss',
    gradient: 'from-[#28161c] via-[#17141f] to-[#0d1017]',
    ring: 'border-rose-400/25',
    iconColor: 'text-rose-300/80',
    Icon: Skull,
  },
  weapons: {
    label: 'Weapon',
    gradient: 'from-[#262013] via-[#171923] to-[#0d1017]',
    ring: 'border-[#d4af37]/30',
    iconColor: 'text-[#e5c158]/85',
    Icon: Swords,
  },
  talismans: {
    label: 'Talisman',
    gradient: 'from-[#1a1a30] via-[#151826] to-[#0d1017]',
    ring: 'border-indigo-400/30',
    iconColor: 'text-indigo-300/85',
    Icon: Sparkles,
  },
  items: {
    label: 'Item',
    gradient: 'from-[#13241f] via-[#141a24] to-[#0d1017]',
    ring: 'border-emerald-400/25',
    iconColor: 'text-emerald-300/80',
    Icon: Package,
  },
};

export function EntityImage({
  src,
  alt,
  kind,
  size = 'md',
}: {
  src: string | null;
  alt: string;
  kind: ConcreteWikiCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'banner';
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const isPortraitCover = kind === 'bosses';
  const styleMeta = FALLBACK_STYLES[kind];
  const FallbackIcon = styleMeta.Icon;

  const containerClasses = {
    xs: 'h-9 w-9 rounded-lg',
    sm: isPortraitCover ? 'h-16 w-20 rounded-xl' : 'h-16 w-16 rounded-xl',
    md: isPortraitCover ? 'h-20 w-24 rounded-xl' : 'h-20 w-20 rounded-xl',
    lg: isPortraitCover ? 'h-32 w-40 sm:h-36 sm:w-48 rounded-2xl' : 'h-28 w-28 sm:h-32 sm:w-32 rounded-2xl',
    banner: 'aspect-[16/9] w-full rounded-xl',
  }[size];

  const paddingClasses = isPortraitCover
    ? 'p-0'
    : {
        xs: 'p-0.5',
        sm: 'p-1',
        md: 'p-1.5',
        lg: 'p-1.5',
        banner: 'p-2',
      }[size];

  const fallbackIconSize = {
    xs: 16,
    sm: 24,
    md: 28,
    lg: 38,
    banner: 44,
  }[size];

  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#2a3449] bg-gradient-to-br ${
        showImage
          ? isPortraitCover
            ? 'from-[#111520] to-[#0a0d14]'
            : 'from-[#1a2130] via-[#131824] to-[#0c1018]'
          : styleMeta.gradient
      } ${containerClasses} ${showImage ? paddingClasses : 'p-0'}`}
    >
      {showImage ? (
        <>
          {!isPortraitCover && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.12),transparent_68%)]"
            />
          )}
          <img
            src={src!}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className={
              isPortraitCover
                ? 'h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105'
                : 'relative z-10 h-full w-full scale-[1.04] object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]'
            }
          />
          {isPortraitCover && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"
            />
          )}
        </>
      ) : (
        /* Sleek themed emblem placeholder when API image is missing or broken */
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-1 text-center">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute h-[76%] w-[76%] max-h-24 max-w-24 rounded-full border ${styleMeta.ring} bg-white/[0.02]`}
          />
          <FallbackIcon
            size={fallbackIconSize}
            className={`relative z-10 ${styleMeta.iconColor} drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]`}
          />
          {size !== 'xs' && (
            <span className="relative z-10 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-300/75">
              {size === 'lg' || size === 'banner' ? `${styleMeta.label} Archive` : styleMeta.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
  compact = false,
}: {
  message: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  return (
    <div
      role="alert"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-950/30 text-rose-100 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3.5 text-sm'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle size={compact ? 15 : 18} className="shrink-0 text-rose-400" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:bg-rose-500/30"
        >
          <RefreshCw size={13} />
          Retry
        </button>
      )}
    </div>
  );
}

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Loading entries">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-3.5 rounded-xl border border-[#232b3d] bg-[#141924] p-3.5"
        >
          <div className="h-16 w-16 shrink-0 rounded-xl bg-[#202738]" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-3/4 rounded bg-[#232b3d]" />
            <div className="h-3 w-1/2 rounded bg-[#1b2232]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WeaponPicker({
  weapons,
  selectedWeapon,
  onSelect,
  loading,
  label = 'Weapon',
  placeholder = 'Search weapons (e.g., Uchigatana, Moonveil)...',
}: {
  weapons: ApiWeapon[];
  selectedWeapon: ApiWeapon | null;
  onSelect: (weapon: ApiWeapon) => void;
  loading?: boolean;
  label?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const featuredNames = [
        'uchigatana',
        "bloodhound's fang",
        'moonveil',
        'greatsword',
        'rivers of blood',
        'blasphemous blade',
        'claymore',
        'dark moon greatsword',
        'nagakiba',
        'sword of night and flame',
        'reduvia',
        'giant-crusher',
      ];
      const featured = weapons.filter((w) => featuredNames.includes(w.name.toLowerCase()));
      const rest = weapons.filter((w) => !featuredNames.includes(w.name.toLowerCase()));
      return [...featured, ...rest].slice(0, 60);
    }
    return weapons
      .filter(
        (w) =>
          w.name.toLowerCase().includes(q) || w.category.toLowerCase().includes(q)
      )
      .slice(0, 60);
  }, [weapons, query]);

  const selectedScaling = parseWeaponScaling(selectedWeapon);

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={loading && weapons.length === 0}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border bg-[#10141d] px-3 py-1.5 text-left text-sm text-slate-100 transition focus:outline-none disabled:opacity-60 ${
          open
            ? 'border-[#d4af37]/75 ring-2 ring-[#d4af37]/20'
            : 'border-[#2a3347] hover:border-[#d4af37]/50'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {selectedWeapon ? (
            <>
              <EntityImage
                src={selectedWeapon.image}
                alt={selectedWeapon.name}
                kind="weapons"
                size="xs"
              />
              <div className="min-w-0">
                <div className="truncate font-medium text-slate-100">{selectedWeapon.name}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="truncate">{selectedWeapon.category}</span>
                  {selectedScaling.length > 0 && (
                    <span className="font-mono-num text-[#e5c158]">
                      •{' '}
                      {selectedScaling
                        .slice(0, 2)
                        .map((s) => `${s.stat.slice(0, 3).toUpperCase()} ${s.grade}`)
                        .join(' / ')}
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <span className="flex items-center gap-2 py-1.5 text-slate-400">
              <Shield size={15} className="text-slate-500" />
              {loading ? 'Loading weapons...' : 'Select a weapon'}
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform ${
            open ? 'rotate-180 text-[#e8c96b]' : 'text-slate-400'
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-xl border border-[#2f3a52] bg-[#121722] shadow-2xl shadow-black/80">
          <div className="flex items-center gap-2 border-b border-[#252e42] bg-[#0e121b] px-3 py-2">
            <Search size={14} className="shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-200"
                aria-label="Clear weapon filter"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-slate-400">
                No weapons match &ldquo;{query}&rdquo;.
              </div>
            ) : (
              filtered.map((weapon) => {
                const isSelected = selectedWeapon?.id === weapon.id;
                const sc = parseWeaponScaling(weapon);
                return (
                  <button
                    key={weapon.id}
                    type="button"
                    onClick={() => {
                      onSelect(weapon);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'bg-[#d4af37]/18 text-[#f7e19c] shadow-[inset_0_0_0_1px_rgba(212,175,55,0.35)]'
                        : 'text-slate-200 hover:bg-[#1c2334] hover:text-[#f3d988]'
                    }`}
                  >
                    <EntityImage
                      src={weapon.image}
                      alt={weapon.name}
                      kind="weapons"
                      size="xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold">{weapon.name}</div>
                      <div className="truncate text-[11px] text-slate-400">
                        {weapon.category} • {weapon.weight} wt
                      </div>
                    </div>
                    {sc.length > 0 && (
                      <div className="flex shrink-0 gap-1">
                        {sc.slice(0, 2).map((s) => (
                          <span
                            key={s.stat}
                            className="font-mono-num rounded bg-[#0c1018] px-1.5 py-0.5 text-[10px] font-medium text-[#e5c158]"
                          >
                            {s.stat.slice(0, 3).toUpperCase()} {s.grade}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
