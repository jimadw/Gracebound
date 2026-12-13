import { MapPin, Skull, Star, X } from 'lucide-react';
import type { EvaluatedBossMatchup, MatchupTier } from '../../engine/battleAdvisor';
import { getMapImagePath, type ResolvedMapPin } from '../../engine/mapResolver';

export interface MapMarkerItem {
  id: string;
  label: string;
  x: number;
  y: number;
  region: string;
  kind: 'boss' | 'weapon' | 'region';
  tier?: MatchupTier;
  detail?: string;
  drops?: string[];
  tacticalNote?: string;
  bossRef?: EvaluatedBossMatchup;
}

interface LandsBetweenMapProps {
  markers: MapMarkerItem[];
  highlightedMarkerId: string | null;
  customPin: ResolvedMapPin | null;
  onSelectMarker: (markerId: string | null) => void;
}

export function LandsBetweenMap({
  markers,
  highlightedMarkerId,
  customPin,
  onSelectMarker,
}: LandsBetweenMapProps) {
  const allMarkers: MapMarkerItem[] = [...markers];
  if (customPin && !allMarkers.some((m) => m.id === customPin.id)) {
    allMarkers.push({
      id: customPin.id,
      label: customPin.label,
      x: customPin.x,
      y: customPin.y,
      region: customPin.region,
      kind: customPin.kind,
      detail: customPin.detail,
    });
  }

  const activeMarker =
    allMarkers.find((m) => m.id === highlightedMarkerId) ??
    allMarkers.find((m) => m.kind === 'weapon') ??
    allMarkers[0] ??
    null;

  return (
    <div className="flex flex-col rounded-2xl border border-[#262f42] bg-[#121620] p-4 shadow-lg shadow-black/35 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#f1da93]">
            <MapPin size={16} className="text-[#d4af37]" />
            Lands Between Tactical Map
          </h3>
          <p className="text-xs text-slate-400">
            Static cartographic chart with percentage-based (%) boss &amp; weapon drop highlights.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            Good
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
            Neutral
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]" />
            Bad
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star size={12} className="fill-[#f3d780] text-[#f3d780]" />
            Weapon / Drop
          </span>
        </div>
      </div>

      {/* Static Map Image + Pure Percentage-Positioned Markers */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#2c364c] bg-[#090d14]">
        <img
          src={getMapImagePath()}
          alt="Static cartographic map of The Lands Between"
          className="h-full w-full select-none object-cover"
          draggable={false}
        />

        {allMarkers.map((marker) => {
          const isSelected = activeMarker?.id === marker.id;
          const isWeapon = marker.kind === 'weapon';
          const colorClasses = isWeapon
            ? 'border-[#f7e19c] bg-[#d4af37] text-[#090b10]'
            : marker.tier === 'good'
              ? 'border-emerald-200 bg-emerald-500 text-emerald-950'
              : marker.tier === 'bad'
                ? 'border-rose-200 bg-rose-500 text-rose-950'
                : marker.tier === 'neutral'
                  ? 'border-amber-200 bg-amber-400 text-amber-950'
                  : 'border-sky-200 bg-sky-400 text-sky-950';

          return (
            <div
              key={marker.id}
              style={{
                left: `${marker.x}%`,
                top: `${marker.y}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                isSelected ? 'z-20' : 'z-10 hover:z-20'
              }`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="pin-pulse pointer-events-none absolute left-1/2 top-1/2 h-7 w-7 rounded-full border-2 border-[#f3d780]"
                />
              )}
              <button
                type="button"
                onClick={() => onSelectMarker(marker.id)}
                title={`${marker.label} — ${marker.region} (${marker.x}%, ${marker.y}%)`}
                aria-label={`Highlight ${marker.label} in ${marker.region}`}
                className={`relative flex items-center justify-center rounded-full border-2 shadow-lg shadow-black/70 transition-transform ${
                  isSelected ? 'h-6 w-6 scale-110 ring-2 ring-[#f3d780]/70' : 'h-4 w-4 hover:scale-125'
                } ${colorClasses}`}
              >
                {isWeapon ? (
                  <Star size={isSelected ? 12 : 9} className="fill-current" />
                ) : (
                  <Skull size={isSelected ? 11 : 8} />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Selected Pin Info Strip */}
      {activeMarker && (
        <div className="mt-3 rounded-xl border border-[#2a3449] bg-[#0e121b] p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[#f5dfa0]">{activeMarker.label}</span>
                <span className="rounded-full border border-[#2b354b] bg-[#161c29] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  {activeMarker.region}
                </span>
                <span className="font-mono-num text-[10px] text-slate-500">
                  ({activeMarker.x}%, {activeMarker.y}%)
                </span>
                {activeMarker.tier && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      activeMarker.tier === 'good'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : activeMarker.tier === 'bad'
                          ? 'bg-rose-500/15 text-rose-300'
                          : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {activeMarker.tier} Matchup
                  </span>
                )}
              </div>
              {activeMarker.tacticalNote && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {activeMarker.tacticalNote}
                </p>
              )}
              {activeMarker.detail && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {activeMarker.detail}
                </p>
              )}
              {activeMarker.drops && activeMarker.drops.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">Drops:</span>
                  {activeMarker.drops.slice(0, 4).map((drop, idx) => (
                    <span
                      key={`${drop}-${idx}`}
                      className="rounded bg-[#171d2a] px-2 py-0.5 text-slate-300"
                    >
                      {drop}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {highlightedMarkerId && (
              <button
                type="button"
                onClick={() => onSelectMarker(null)}
                aria-label="Clear pin highlight"
                className="rounded-lg p-1 text-slate-500 transition hover:bg-[#1a2132] hover:text-slate-200"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
