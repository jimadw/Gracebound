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
          className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a3998b]"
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
        className={`flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-md border bg-[#0f0d0b] px-3 py-2 text-left text-sm text-[#efe8db] transition focus:outline-none disabled:opacity-55 ${
          open
            ? 'border-[#c5a059]/70 ring-1 ring-[#c5a059]/25'
            : 'border-[#c5a059]/20 hover:border-[#c5a059]/45'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-[#efe8db]">
            {selectedOption?.label ?? 'Select...'}
          </span>
          {selectedOption?.badge && (
            <span className="font-mono-num shrink-0 rounded border border-[#c5a059]/30 bg-[#1e1a14] px-1.5 py-0.5 text-[10px] font-semibold text-[#e2c484]">
              {selectedOption.badge}
            </span>
          )}
        </div>
        <ChevronDown
          size={15}
          className={`shrink-0 transition-transform ${
            open ? 'rotate-180 text-[#dfc07b]' : 'text-[#8c8274]'
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="er-dropdown-menu absolute left-0 right-0 z-50 mt-1.5 rounded-md border border-[#c5a059]/35 bg-[#151310] p-1 shadow-2xl shadow-black/85"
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
                className={`flex min-h-[40px] w-full items-center justify-between gap-2.5 rounded px-2.5 py-2 text-left transition ${
                  isSelected
                    ? 'bg-[#262018] text-[#f2dfa9] shadow-[inset_2px_0_0_#c5a059]'
                    : isFocused
                      ? 'bg-[#1d1915] text-[#e9d29c]'
                      : 'text-[#ddd5c7] hover:bg-[#1d1915] hover:text-[#e9d29c]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold sm:text-sm">{opt.label}</span>
                    {opt.badge && (
                      <span className="font-mono-num shrink-0 rounded bg-[#0d0b09] px-1.5 py-0.5 text-[10px] font-medium text-[#d8b772]">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  {opt.sublabel && (
                    <div className="mt-0.5 truncate text-[11px] text-[#9b9183]">{opt.sublabel}</div>
                  )}
                </div>
                {isSelected && <Check size={14} className="shrink-0 text-[#dfc07b]" />}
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
    gradient: 'from-[#261616] via-[#171211] to-[#0d0b0a]',
    ring: 'border-rose-400/25',
    iconColor: 'text-rose-300/80',
    Icon: Skull,
  },
  weapons: {
    label: 'Weapon',
    gradient: 'from-[#241e14] via-[#171410] to-[#0d0b0a]',
    ring: 'border-[#c5a059]/30',
    iconColor: 'text-[#dfc07b]/85',
    Icon: Swords,
  },
  talismans: {
    label: 'Talisman',
    gradient: 'from-[#201c28] via-[#161419] to-[#0d0b0a]',
    ring: 'border-amber-300/25',
    iconColor: 'text-[#d8c49a]/85',
    Icon: Sparkles,
  },
  items: {
    label: 'Item',
    gradient: 'from-[#18211b] via-[#141613] to-[#0d0b0a]',
    ring: 'border-emerald-400/25',
    iconColor: 'text-emerald-300/75',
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
    xs: 'h-9 w-9 rounded',
    sm: isPortraitCover ? 'h-16 w-20 rounded-md' : 'h-16 w-16 rounded-md',
    md: isPortraitCover ? 'h-20 w-24 rounded-md' : 'h-20 w-20 rounded-md',
    lg: isPortraitCover ? 'h-32 w-40 sm:h-36 sm:w-48 rounded-md' : 'h-28 w-28 sm:h-32 sm:w-32 rounded-md',
    banner: 'aspect-[16/9] w-full rounded-md',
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
    xs: 15,
    sm: 22,
    md: 26,
    lg: 36,
    banner: 42,
  }[size];

  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#c5a059]/22 bg-gradient-to-br ${
        showImage
          ? isPortraitCover
            ? 'from-[#14110e] to-[#0b0a09]'
            : 'from-[#1d1915] via-[#14120f] to-[#0c0a09]'
          : styleMeta.gradient
      } ${containerClasses} ${showImage ? paddingClasses : 'p-0'}`}
    >
      {showImage ? (
        <>
          {!isPortraitCover && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(197,160,89,0.12),transparent_68%)]"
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
                : 'relative z-10 h-full w-full scale-[1.04] object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)]'
            }
          />
          {isPortraitCover && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
            />
          )}
        </>
      ) : (
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-1 text-center">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute h-[74%] w-[74%] max-h-24 max-w-24 rounded-full border ${styleMeta.ring} bg-white/[0.015]`}
          />
          <FallbackIcon
            size={fallbackIconSize}
            className={`relative z-10 ${styleMeta.iconColor} drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]`}
          />
          {size !== 'xs' && (
            <span className="font-display relative z-10 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#cfc5b5]/75">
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
      className={`flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-500/35 bg-rose-950/30 text-rose-100 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-sm'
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
          className="inline-flex items-center gap-1.5 rounded border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:bg-rose-500/30"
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
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" aria-label="Loading entries">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-3.5 rounded-md border border-[#c5a059]/15 bg-[#13110f] p-3"
        >
          <div className="h-16 w-16 shrink-0 rounded-md bg-[#1f1b17]" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-3/4 rounded bg-[#231f1a]" />
            <div className="h-3 w-1/2 rounded bg-[#1a1713]" />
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
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a3998b]">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={loading && weapons.length === 0}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-md border bg-[#0f0d0b] px-2.5 py-1.5 text-left text-sm text-[#efe8db] transition focus:outline-none disabled:opacity-60 ${
          open
            ? 'border-[#c5a059]/70 ring-1 ring-[#c5a059]/25'
            : 'border-[#c5a059]/20 hover:border-[#c5a059]/45'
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
                <div className="font-display truncate text-xs font-semibold text-[#efe8db] sm:text-sm">
                  {selectedWeapon.name}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#9b9183]">
                  <span className="truncate">{selectedWeapon.category}</span>
                  {selectedScaling.length > 0 && (
                    <span className="font-mono-num text-[#dfc07b]">
                      ·{' '}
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
            <span className="flex items-center gap-2 py-1 text-[#9b9183]">
              <Shield size={15} className="text-[#787064]" />
              {loading ? 'Loading weapons...' : 'Select a weapon'}
            </span>
          )}
        </div>
        <ChevronDown
          size={15}
          className={`shrink-0 transition-transform ${
            open ? 'rotate-180 text-[#dfc07b]' : 'text-[#8c8274]'
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-md border border-[#c5a059]/35 bg-[#151310] shadow-2xl shadow-black/85">
          <div className="flex items-center gap-2 border-b border-[#c5a059]/20 bg-[#0f0d0b] px-3 py-2">
            <Search size={14} className="shrink-0 text-[#9b9183]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent text-xs text-[#efe8db] placeholder:text-[#787064] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[#9b9183] hover:text-[#efe8db]"
                aria-label="Clear weapon filter"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="er-dropdown-menu p-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-[#9b9183]">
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
                    className={`flex min-h-[42px] w-full items-center gap-2.5 rounded px-2 py-1.5 text-left transition ${
                      isSelected
                        ? 'bg-[#262018] text-[#f2dfa9] shadow-[inset_2px_0_0_#c5a059]'
                        : 'text-[#ddd5c7] hover:bg-[#1d1915] hover:text-[#e9d29c]'
                    }`}
                  >
                    <EntityImage
                      src={weapon.image}
                      alt={weapon.name}
                      kind="weapons"
                      size="xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-display truncate text-xs font-semibold">{weapon.name}</div>
                      <div className="truncate text-[11px] text-[#9b9183]">
                        {weapon.category} ·{' '}
                        <span className="font-mono-num">{weapon.weight} wt</span>
                      </div>
                    </div>
                    {sc.length > 0 && (
                      <div className="flex shrink-0 gap-1">
                        {sc.slice(0, 2).map((s) => (
                          <span
                            key={s.stat}
                            className="font-mono-num rounded bg-[#0c0a09] px-1.5 py-0.5 text-[10px] font-medium text-[#d8b772]"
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
