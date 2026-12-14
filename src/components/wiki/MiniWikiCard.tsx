import {
  Compass,
  Heart,
  MapPin,
  Package,
  Scale,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import type { WikiEntry } from '../../types/eldenRing';
import { EntityImage } from '../common/StateViews';
import { resolveWikiEntryMapPin } from '../../engine/mapResolver';

interface MiniWikiCardProps {
  entry: WikiEntry | null;
  onOpenInAdvisor: (entry: WikiEntry) => void;
  onHighlightOnMap: (entry: WikiEntry) => void;
}

const CATEGORY_META = {
  bosses: {
    label: 'Boss',
    badgeClass: 'border-rose-500/35 bg-rose-950/35 text-rose-200',
    icon: Skull,
  },
  weapons: {
    label: 'Weapon',
    badgeClass: 'border-[#c5a059]/40 bg-[#241e14] text-[#ead5a1]',
    icon: Swords,
  },
  talismans: {
    label: 'Talisman',
    badgeClass: 'border-amber-400/35 bg-amber-950/30 text-amber-200',
    icon: Sparkles,
  },
  items: {
    label: 'Item',
    badgeClass: 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200',
    icon: Package,
  },
} as const;

export function MiniWikiCard({
  entry,
  onOpenInAdvisor,
  onHighlightOnMap,
}: MiniWikiCardProps) {
  if (!entry) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-md border border-dashed border-[#c5a059]/25 bg-[#13110f]/80 p-8 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-md border border-[#c5a059]/25 bg-[#1a1714]">
          <Swords size={22} className="text-[#c5a059]/80" />
        </div>
        <h3 className="font-display text-base font-semibold text-[#efe8db]">
          Select an Entry to Inspect
        </h3>
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#9b9183]">
          Choose any boss, weapon, talisman, or item from the index to inspect its lore, stats,
          scaling, drops, and tactical actions.
        </p>
      </div>
    );
  }

  const meta = CATEGORY_META[entry.kind];
  const CategoryIcon = meta.icon;
  const mapPin = resolveWikiEntryMapPin(entry);
  const isBoss = entry.kind === 'bosses';

  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-[#c5a059]/25 bg-[#13110f] shadow-xl shadow-black/50">
      {/* Header Showcase */}
      <div className="border-b border-[#c5a059]/20 bg-gradient-to-b from-[#1a1714] to-[#13110f] p-4 sm:p-5">
        {isBoss ? (
          <div className="space-y-3.5">
            <EntityImage src={entry.image} alt={entry.name} kind="bosses" size="banner" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${meta.badgeClass}`}
                >
                  <CategoryIcon size={11} />
                  {meta.label}
                </span>
                <span className="text-[11px] font-medium text-[#a3998b]">{entry.region}</span>
              </div>
              <h2 className="font-display mt-2 text-xl font-semibold leading-snug text-[#f0dca8]">
                {entry.name}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#cfc5b5]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#c5a059]" />
                  {entry.location}
                </span>
                <span className="font-mono-num inline-flex items-center gap-1.5 text-rose-300">
                  <Heart size={13} />
                  HP {entry.healthPoints}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <EntityImage src={entry.image} alt={entry.name} kind={entry.kind} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${meta.badgeClass}`}
                >
                  <CategoryIcon size={11} />
                  {meta.label}
                </span>
                {entry.kind === 'weapons' && (
                  <span className="text-[11px] font-medium text-[#a3998b]">{entry.category}</span>
                )}
                {entry.kind === 'items' && entry.type && (
                  <span className="text-[11px] font-medium text-[#a3998b]">{entry.type}</span>
                )}
              </div>
              <h2 className="font-display mt-1.5 text-lg font-semibold leading-snug text-[#f0dca8] sm:text-xl">
                {entry.name}
              </h2>
              {entry.kind === 'weapons' && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#cfc5b5]">
                  <Scale size={13} className="text-[#c5a059]" />
                  <span>
                    Weight: <strong className="font-mono-num text-[#efe8db]">{entry.weight}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onOpenInAdvisor(entry)}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#c5a059]/50 bg-[#241e15] px-3 py-2 text-xs font-semibold text-[#f2dfa9] transition hover:bg-[#2f271b]"
          >
            <Compass size={14} />
            Open in Battle Advisor
          </button>
          <button
            type="button"
            onClick={() => onHighlightOnMap(entry)}
            disabled={!mapPin}
            title={
              mapPin
                ? `Highlight ${mapPin.region} on the Lands Between map`
                : 'No map coordinate is recorded for this entry'
            }
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#c5a059]/25 bg-[#1a1714] px-3 py-2 text-xs font-semibold text-[#e6ddd0] transition hover:border-[#c5a059]/50 hover:text-[#f2dfa9] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <MapPin size={14} className="text-[#c5a059]" />
            {mapPin ? `Highlight on Map (${mapPin.region})` : 'No Map Pin Available'}
          </button>
        </div>
      </div>

      {/* Editorial Body — Horizontal Hairline Dividers instead of Nested Boxes */}
      <div className="divide-y divide-[#c5a059]/15 px-4 py-1 sm:px-5">
        {/* Description */}
        <div className="py-4">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
            Lore &amp; Description
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#d9d0c1]">{entry.description}</p>
        </div>

        {/* WEAPON STATS */}
        {entry.kind === 'weapons' && (
          <>
            <div className="grid grid-cols-1 gap-5 py-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
                  <Swords size={12} className="text-[#c5a059]" />
                  Attack Power
                </div>
                <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
                  {entry.attack.map((a) => (
                    <div key={a.name} className="border-b border-[#c5a059]/10 pb-1">
                      <dt className="text-[10px] uppercase text-[#8f8577]">{a.name}</dt>
                      <dd
                        className={`font-mono-num text-xs font-semibold ${
                          a.amount > 0 ? 'text-[#efe8db]' : 'text-[#5b544a]'
                        }`}
                      >
                        {a.amount}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
                  <Shield size={12} className="text-[#a89f91]" />
                  Guarded Negation
                </div>
                <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
                  {entry.defence.map((d) => (
                    <div key={d.name} className="border-b border-[#c5a059]/10 pb-1">
                      <dt className="text-[10px] uppercase text-[#8f8577]">{d.name}</dt>
                      <dd
                        className={`font-mono-num text-xs font-semibold ${
                          d.amount > 0 ? 'text-[#efe8db]' : 'text-[#5b544a]'
                        }`}
                      >
                        {d.amount}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 py-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
                  Attribute Scaling
                </div>
                <div className="flex flex-wrap gap-2">
                  {entry.scalesWith.length > 0 ? (
                    entry.scalesWith.map((sc) => (
                      <div
                        key={sc.name}
                        className="inline-flex items-center gap-1.5 rounded border border-[#c5a059]/30 bg-[#1d1913] px-2.5 py-1"
                      >
                        <span className="text-xs text-[#cfc5b5]">{sc.name}</span>
                        <span className="font-mono-num text-xs font-bold text-[#ead5a1]">
                          {sc.scaling}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-[#787064]">No scaling listed</span>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
                  Required Attributes
                </div>
                <div className="flex flex-wrap gap-2">
                  {entry.requiredAttributes.filter((r) => r.amount > 0).length > 0 ? (
                    entry.requiredAttributes
                      .filter((r) => r.amount > 0)
                      .map((req) => (
                        <div
                          key={req.name}
                          className="inline-flex items-center gap-1.5 rounded border border-[#c5a059]/20 bg-[#181512] px-2.5 py-1"
                        >
                          <span className="text-xs text-[#a3998b]">{req.name}</span>
                          <span className="font-mono-num text-xs font-semibold text-[#efe8db]">
                            {req.amount}
                          </span>
                        </div>
                      ))
                  ) : (
                    <span className="text-xs text-[#787064]">No stat requirements</span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* BOSS DROPS */}
        {entry.kind === 'bosses' && (
          <div className="py-4">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
              <Trophy size={12} className="text-[#c5a059]" />
              Boss Drops &amp; Spoils
            </div>
            {entry.drops.length > 0 ? (
              <ul className="space-y-1.5">
                {entry.drops.map((drop, i) => (
                  <li
                    key={`${drop}-${i}`}
                    className="flex items-center gap-2.5 text-xs text-[#e2d9ca]"
                  >
                    <span className="h-1 w-1 shrink-0 rounded-full bg-[#c5a059]" />
                    <span>{drop}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#787064]">No drops recorded.</p>
            )}
          </div>
        )}

        {/* TALISMAN / ITEM EFFECT */}
        {(entry.kind === 'talismans' || entry.kind === 'items') && (
          <div className="py-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#dfc07b]">
              <Sparkles size={12} />
              In-Game Effect
            </div>
            <p className="text-sm leading-relaxed text-[#efe8db]">{entry.effect}</p>
          </div>
        )}

        {/* Static map note */}
        {mapPin?.detail && (
          <div className="py-3.5 text-xs leading-relaxed text-[#dec995]">
            <span className="font-semibold uppercase tracking-wider text-[#c5a059]">
              Location Note:{' '}
            </span>
            {mapPin.detail}
          </div>
        )}
      </div>
    </article>
  );
}
