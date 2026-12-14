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
    }, 180);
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
    if (window.innerWidth < 1024 && !(window.innerHeight <= 500 && window.innerWidth > window.innerHeight)) {
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <section className="space-y-5">
      {/* Search & Filter Controls Bar */}
      <div className="rounded-md border border-[#c5a059]/20 bg-[#13110f] p-4 sm:p-5">
        <div className="flex flex-col gap-3.5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ead5a1]">
              Elden Ring Codex &amp; Wiki Search
            </h2>
            <p className="mt-0.5 text-xs text-[#9b9183]">
              Explore bosses, armaments, talismans, and items across The Lands Between.
            </p>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8f8577]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bosses, weapons, items, or talismans (e.g., Uchigatana, Malenia, Erdtree's Favor)..."
              aria-label="Search Elden Ring Wiki"
              className="w-full rounded-md border border-[#c5a059]/25 bg-[#0d0b09] py-2.5 pl-10 pr-10 text-sm text-[#efe8db] placeholder:text-[#787064] transition focus:border-[#c5a059]/70 focus:outline-none focus:ring-1 focus:ring-[#c5a059]/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#9b9183] transition hover:bg-[#1f1b17] hover:text-[#efe8db]"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Category pills + quick search suggestions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#c5a059]/12 pt-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Category filters">
              {FILTER_PILLS.map((pill) => {
                const Icon = pill.icon;
                const active = category === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setCategory(pill.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'border-[#c5a059]/60 bg-[#251f16] text-[#f2dfa9]'
                        : 'border-[#c5a059]/18 bg-[#181512] text-[#b5ab9c] hover:border-[#c5a059]/40 hover:text-[#efe8db]'
                    }`}
                  >
                    <Icon size={13} />
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#9b9183]">
              <span className="mr-0.5 text-[#787064]">Quick try:</span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded border border-[#c5a059]/18 bg-[#0f0d0b] px-2 py-0.5 text-[#cbc1b2] transition hover:border-[#c5a059]/45 hover:text-[#f0dca8]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {partialError && <ErrorBanner message={partialError} compact />}

      {/* Main 2-column Master-Detail Layout (also 2-col in mobile landscape) */}
      <div className="er-landscape-2col grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Results Column */}
        <div className="min-w-0 lg:col-span-7">
          {error ? (
            <ErrorBanner message={error} onRetry={() => setRetryTick((t) => t + 1)} />
          ) : loading ? (
            <LoadingGrid count={8} />
          ) : entries.length === 0 ? (
            <div className="rounded-md border border-[#c5a059]/20 bg-[#13110f] p-10 text-center">
              <Search size={26} className="mx-auto text-[#787064]" />
              <h3 className="font-display mt-3 text-base font-semibold text-[#efe8db]">
                No Matching Entries Found
              </h3>
              <p className="mt-1 text-xs text-[#9b9183]">
                No entries matched &ldquo;{debouncedQuery}&rdquo; in the selected category. Try a
                shorter keyword or switch to &ldquo;All&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="mt-4 rounded border border-[#c5a059]/45 bg-[#241e15] px-3.5 py-1.5 text-xs font-semibold text-[#f0dca8] hover:bg-[#2f271b]"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="er-landscape-stack grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {entries.map((entry) => {
                const isSelected = selectedEntry?.id === entry.id;
                return (
                  <button
                    key={`${entry.kind}-${entry.id}`}
                    type="button"
                    onClick={() => handleSelectEntry(entry)}
                    className={`group flex min-w-0 items-center gap-3 rounded-md border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-[#c5a059]/60 bg-[#1f1a14] shadow-[inset_2px_0_0_#c5a059]'
                        : 'border-[#c5a059]/16 bg-[#13110f] hover:border-[#c5a059]/38 hover:bg-[#1a1714]'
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
                        <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#c5a059]">
                          {entry.kind === 'bosses'
                            ? 'Boss'
                            : entry.kind === 'weapons'
                              ? entry.category
                              : entry.kind === 'talismans'
                                ? 'Talisman'
                                : entry.type || 'Item'}
                        </span>
                        {entry.kind === 'weapons' && entry.weight > 0 && (
                          <span className="font-mono-num shrink-0 text-[10px] text-[#8f8577]">
                            {entry.weight} wt
                          </span>
                        )}
                      </div>
                      <div className="font-display mt-0.5 truncate text-sm font-semibold text-[#efe8db] group-hover:text-[#f2dfa9]">
                        {entry.name}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9d9384]">
                        {entry.kind === 'bosses' ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={11} className="shrink-0 text-[#8f8577]" />
                            <span className="truncate">{entry.location}</span>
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
        <div ref={detailRef} className="min-w-0 lg:sticky lg:top-20 lg:col-span-5">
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
