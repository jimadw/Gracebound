import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  MapPin,
  Package,
  Search,
  Skull,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import type { WikiCategory, WikiEntry } from '../../types/eldenRing';
import { searchWiki } from '../../services/eldenRingApi';
import { EntityImage, ErrorBanner, LoadingGrid } from '../common/StateViews';
import { MiniWikiCard } from './MiniWikiCard';

interface WikiSearchModeProps {
  onOpenInAdvisor: (entry: WikiEntry) => void;
  onHighlightOnMap: (entry: WikiEntry) => void;
}

const FILTER_PILLS: Array<{
  id: WikiCategory;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'all', label: 'All', icon: BookOpen },
  { id: 'bosses', label: 'Bosses', icon: Skull },
  { id: 'weapons', label: 'Weapons', icon: Swords },
  { id: 'items', label: 'Items', icon: Package },
  { id: 'talismans', label: 'Talismans', icon: Sparkles },
];

const QUICK_SEARCHES = ['Uchigatana', 'Malenia', 'Moonveil', 'Erdtree', 'Radahn', 'Greatsword'];

export function WikiSearchMode({
  onOpenInAdvisor,
  onHighlightOnMap,
}: WikiSearchModeProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState<WikiCategory>('all');
  const [entries, setEntries] = useState<WikiEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<WikiEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partialError, setPartialError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query]);

  const loadEntries = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      setPartialError(null);
      try {
        const res = await searchWiki(debouncedQuery, category, signal);
        setEntries(res.entries);
        setPartialError(res.partialError ?? null);
        setSelectedEntry((prev) => {
          if (prev && res.entries.some((e) => e.id === prev.id)) return prev;
          return res.entries[0] ?? null;
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while loading Elden Ring entries.'
        );
      } finally {
        setLoading(false);
      }
    },
    [debouncedQuery, category]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadEntries(controller.signal);
    return () => controller.abort();
  }, [loadEntries, retryTick]);

  const handleSelectEntry = (entry: WikiEntry) => {
    setSelectedEntry(entry);
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <section className="space-y-5">
      {/* Search & Filter Controls Bar */}
      <div className="rounded-2xl border border-[#262f42] bg-[#121620] p-4 shadow-lg shadow-black/30 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-lg font-semibold text-[#f1da93]">
              Elden Ring Wiki Search
            </h2>
            <p className="text-xs text-slate-400">
              Explore bosses, armaments, talismans, and items across The Lands Between.
            </p>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bosses, weapons, items, or talismans (e.g., Uchigatana, Malenia, Erdtree's Favor)..."
              aria-label="Search Elden Ring Wiki"
              className="w-full rounded-xl border border-[#2c354b] bg-[#0c1018] py-3 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-[#d4af37] focus:outline-none focus:ring-2 focus:ring-[#d4af37]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-[#1b2232] hover:text-slate-100"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Category pills + quick search suggestions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filters">
              {FILTER_PILLS.map((pill) => {
                const Icon = pill.icon;
                const active = category === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setCategory(pill.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f6e09a]'
                        : 'border-[#273044] bg-[#161c2a] text-slate-300 hover:border-[#3b4764] hover:text-white'
                    }`}
                  >
                    <Icon size={13} />
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
              <span className="mr-0.5 text-slate-500">Quick try:</span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-md border border-[#252e42] bg-[#0e121b] px-2 py-0.5 text-slate-300 transition hover:border-[#d4af37]/40 hover:text-[#f2d885]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {partialError && <ErrorBanner message={partialError} compact />}

      {/* Main 2-column Master-Detail Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Results Column */}
        <div className="lg:col-span-7">
          {error ? (
            <ErrorBanner message={error} onRetry={() => setRetryTick((t) => t + 1)} />
          ) : loading ? (
            <LoadingGrid count={8} />
          ) : entries.length === 0 ? (
            <div className="rounded-2xl border border-[#262f42] bg-[#121620] p-10 text-center">
              <Search size={28} className="mx-auto text-slate-500" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-200">
                No Matching Entries Found
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                No entries matched &ldquo;{debouncedQuery}&rdquo; in the selected category. Try a
                shorter keyword or switch to &ldquo;All&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="mt-4 rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/15 px-3.5 py-1.5 text-xs font-semibold text-[#f3d988] hover:bg-[#d4af37]/25"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {entries.map((entry) => {
                const isSelected = selectedEntry?.id === entry.id;
                return (
                  <button
                    key={`${entry.kind}-${entry.id}`}
                    type="button"
                    onClick={() => handleSelectEntry(entry)}
                    className={`group flex items-center gap-3.5 rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[#d4af37]/65 bg-gradient-to-br from-[#201d15] to-[#151a26] shadow-[0_0_0_1px_rgba(212,175,55,0.2)]'
                        : 'border-[#252e42] bg-[#131823] hover:border-[#3a4663] hover:bg-[#171d2b]'
                    }`}
                  >
                    <EntityImage
                      src={entry.image}
                      alt={entry.name}
                      kind={entry.kind}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#d4af37]/85">
                          {entry.kind === 'bosses'
                            ? 'Boss'
                            : entry.kind === 'weapons'
                              ? entry.category
                              : entry.kind === 'talismans'
                                ? 'Talisman'
                                : entry.type || 'Item'}
                        </span>
                        {entry.kind === 'weapons' && entry.weight > 0 && (
                          <span className="font-mono-num shrink-0 text-[10px] text-slate-400">
                            {entry.weight} wt
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-sm font-semibold text-slate-100 group-hover:text-[#f5dfa0]">
                        {entry.name}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {entry.kind === 'bosses' ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={11} className="shrink-0 text-slate-500" />
                            {entry.location}
                          </span>
                        ) : entry.kind === 'talismans' || entry.kind === 'items' ? (
                          entry.effect || entry.description
                        ) : (
                          entry.description
                        )}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Mini-Wiki Detail Column */}
        <div ref={detailRef} className="lg:sticky lg:top-24 lg:col-span-5">
          <MiniWikiCard
            entry={selectedEntry}
            onOpenInAdvisor={onOpenInAdvisor}
            onHighlightOnMap={onHighlightOnMap}
          />
        </div>
      </div>
    </section>
  );
}
