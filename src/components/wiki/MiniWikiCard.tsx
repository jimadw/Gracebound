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
    badgeClass: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    icon: Skull,
  },
  weapons: {
    label: 'Weapon',
    badgeClass: 'border-[#d4af37]/40 bg-[#d4af37]/10 text-[#f1d685]',
    icon: Swords,
  },
  talismans: {
    label: 'Talisman',
    badgeClass: 'border-indigo-400/35 bg-indigo-500/10 text-indigo-300',
    icon: Sparkles,
  },
  items: {
    label: 'Item',
    badgeClass: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300',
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
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#2a3347] bg-[#121620]/70 p-8 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2a3347] bg-[#171d2a]">
          <Swords size={24} className="text-[#d4af37]/75" />
        </div>
        <h3 className="font-display text-base font-semibold text-slate-200">
          Select an Entry to Inspect
        </h3>
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
          Choose any boss, weapon, talisman, or item from the results list to inspect its stats,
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
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#2a3347] bg-[#141925] shadow-xl shadow-black/40">
      {/* Header banner */}
      <div className="border-b border-[#232c3f] bg-gradient-to-b from-[#1a2132] to-[#141925] p-5">
        {isBoss ? (
          /* Full-bleed widescreen boss portrait banner */
          <div className="space-y-4">
            <EntityImage src={entry.image} alt={entry.name} kind="bosses" size="banner" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                >
                  <CategoryIcon size={12} />
                  {meta.label}
                </span>
                <span className="rounded-full border border-[#2d364b] bg-[#0f131d] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  {entry.region}
                </span>
              </div>
              <h2 className="font-display mt-2 text-xl font-semibold leading-snug text-[#f5dfa0]">
                {entry.name}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <MapPin size={13} className="text-[#e5c158]" />
                  {entry.location}
                </span>
                <span className="font-mono-num inline-flex items-center gap-1 text-rose-300">
                  <Heart size={13} />
                  HP: {entry.healthPoints}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Balanced centered transparent icon showcase for weapons, items & talismans */
          <div className="flex items-center gap-4">
            <EntityImage src={entry.image} alt={entry.name} kind={entry.kind} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                >
                  <CategoryIcon size={12} />
                  {meta.label}
                </span>
                {entry.kind === 'weapons' && (
                  <span className="rounded-full border border-[#2d364b] bg-[#0f131d] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                    {entry.category}
                  </span>
                )}
                {entry.kind === 'items' && entry.type && (
                  <span className="rounded-full border border-[#2d364b] bg-[#0f131d] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                    {entry.type}
                  </span>
                )}
              </div>
              <h2 className="font-display mt-2 text-xl font-semibold leading-snug text-[#f5dfa0]">
                {entry.name}
              </h2>
              {entry.kind === 'weapons' && (
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <Scale size={13} className="text-[#e5c158]" />
                  <span>
                    Weight: <strong className="font-mono-num text-slate-100">{entry.weight}</strong>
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
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d4af37]/50 bg-[#d4af37]/15 px-3.5 py-2.5 text-xs font-semibold text-[#f7e19c] transition hover:bg-[#d4af37]/25"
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
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2e384f] bg-[#1a2132] px-3.5 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-[#d4af37]/45 hover:text-[#f3d988] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <MapPin size={14} className="text-[#e5c158]" />
            {mapPin ? `Highlight on Map (${mapPin.region})` : 'No Map Pin Available'}
          </button>
        </div>
      </div>

      {/* Body details */}
      <div className="space-y-5 p-5">
        {/* Description */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Description
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{entry.description}</p>
        </div>

        {/* WEAPON DETAILS */}
        {entry.kind === 'weapons' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#252e42] bg-[#0f131d] p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Swords size={12} className="text-[#e5c158]" />
                  Attack Power
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {entry.attack.map((a) => (
                    <div
                      key={a.name}
                      className="rounded-lg bg-[#161c29] px-2 py-1.5 text-center"
                    >
                      <div className="text-[10px] uppercase text-slate-400">{a.name}</div>
                      <div
                        className={`font-mono-num text-xs font-semibold ${
                          a.amount > 0 ? 'text-slate-100' : 'text-slate-600'
                        }`}
                      >
                        {a.amount}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#252e42] bg-[#0f131d] p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Shield size={12} className="text-sky-400" />
                  Guarded Damage Negation
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {entry.defence.map((d) => (
                    <div
                      key={d.name}
                      className="rounded-lg bg-[#161c29] px-2 py-1.5 text-center"
                    >
                      <div className="text-[10px] uppercase text-slate-400">{d.name}</div>
                      <div
                        className={`font-mono-num text-xs font-semibold ${
                          d.amount > 0 ? 'text-slate-100' : 'text-slate-600'
                        }`}
                      >
                        {d.amount}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#252e42] bg-[#0f131d] p-3.5">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Attribute Scaling
                </div>
                <div className="flex flex-wrap gap-2">
                  {entry.scalesWith.length > 0 ? (
                    entry.scalesWith.map((sc) => (
                      <div
                        key={sc.name}
                        className="flex items-center gap-1.5 rounded-lg border border-[#d4af37]/30 bg-[#1c1a14] px-2.5 py-1"
                      >
                        <span className="text-xs font-medium text-slate-300">{sc.name}</span>
                        <span className="font-mono-num text-xs font-bold text-[#f3d780]">
                          {sc.scaling}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No scaling listed</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#252e42] bg-[#0f131d] p-3.5">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Required Attributes
                </div>
                <div className="flex flex-wrap gap-2">
                  {entry.requiredAttributes.filter((r) => r.amount > 0).length > 0 ? (
                    entry.requiredAttributes
                      .filter((r) => r.amount > 0)
                      .map((req) => (
                        <div
                          key={req.name}
                          className="flex items-center gap-1.5 rounded-lg border border-[#2a3449] bg-[#161c29] px-2.5 py-1"
                        >
                          <span className="text-xs text-slate-400">{req.name}</span>
                          <span className="font-mono-num text-xs font-semibold text-slate-100">
                            {req.amount}
                          </span>
                        </div>
                      ))
                  ) : (
                    <span className="text-xs text-slate-500">No stat requirements</span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* BOSS DETAILS */}
        {entry.kind === 'bosses' && (
          <div className="rounded-xl border border-[#252e42] bg-[#0f131d] p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Trophy size={13} className="text-[#e5c158]" />
              Boss Drops &amp; Spoils
            </div>
            {entry.drops.length > 0 ? (
              <ul className="space-y-1.5">
                {entry.drops.map((drop, i) => (
                  <li
                    key={`${drop}-${i}`}
                    className="flex items-center gap-2 text-xs text-slate-200"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4af37]" />
                    <span>{drop}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No drops recorded.</p>
            )}
          </div>
        )}

        {/* TALISMAN / ITEM EFFECT */}
        {(entry.kind === 'talismans' || entry.kind === 'items') && (
          <div className="rounded-xl border border-[#2c354c] bg-[#101521] p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#e5c158]">
              <Sparkles size={13} />
              In-Game Effect
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{entry.effect}</p>
          </div>
        )}

        {/* Static map note if available */}
        {mapPin?.detail && (
          <div className="rounded-xl border border-[#d4af37]/25 bg-[#1b1811] px-3.5 py-2.5 text-xs text-[#e8d59b]">
            <strong className="font-semibold text-[#f3d780]">Acquisition / Map Note: </strong>
            {mapPin.detail}
          </div>
        )}
      </div>
    </article>
  );
}
