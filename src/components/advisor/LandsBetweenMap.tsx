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
    <div className="flex flex-col rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#c5a059]/15 pb-3">
        <div>
          <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#ead5a1]">
            <MapPin size={15} className="text-[#c5a059]" />
            Lands Between Tactical Chart
          </h3>
          <p className="mt-0.5 text-xs text-[#9b9183]">
            Percentage-positioned boss arenas and armament drop markers.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#cfc5b5]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Good
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Neutral
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            Bad
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star size={12} className="fill-[#e2c484] text-[#e2c484]" />
            Drop
          </span>
        </div>
      </div>

      {/* Static Map Image + Pure Percentage-Positioned Markers (locked 4:3 aspect ratio across all viewports) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded border border-[#c5a059]/25 bg-[#0a0908]">
        <img
          src={getMapImagePath()}
          alt="Static cartographic map of The Lands Between"
          className="block h-full w-full select-none object-fill"
          draggable={false}
        />

        {allMarkers.map((marker) => {
          const isSelected = activeMarker?.id === marker.id;
          const isWeapon = marker.kind === 'weapon';
          const colorClasses = isWeapon
            ? 'border-[#f7e19c] bg-[#c5a059] text-[#0b0a09]'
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
                  className="pin-pulse pointer-events-none absolute left-1/2 top-1/2 h-7 w-7 rounded-full border-2 border-[#e2c484]"
                />
              )}
              <button
                type="button"
                onClick={() => onSelectMarker(marker.id)}
                title={`${marker.label} — ${marker.region} (${marker.x}%, ${marker.y}%)`}
                aria-label={`Highlight ${marker.label} in ${marker.region}`}
                className={`relative flex items-center justify-center rounded-full border-2 shadow-lg shadow-black/75 transition-transform ${
                  isSelected
                    ? 'h-6 w-6 scale-110 ring-2 ring-[#e2c484]/75'
                    : 'h-4 w-4 hover:scale-125'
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

      {/* Selected Pin Editorial Info Footer (no nested box-in-box) */}
      {activeMarker && (
        <div className="mt-3 border-t border-[#c5a059]/18 pt-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-semibold text-[#f0dca8]">
                  {activeMarker.label}
                </span>
                <span className="text-xs text-[#a3998b]">{activeMarker.region}</span>
                <span className="font-mono-num text-[10px] text-[#787064]">
                  ({activeMarker.x}%, {activeMarker.y}%)
                </span>
                {activeMarker.tier && (
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                      activeMarker.tier === 'good'
                        ? 'border-emerald-500/30 bg-emerald-950/35 text-emerald-300'
                        : activeMarker.tier === 'bad'
                          ? 'border-rose-500/30 bg-rose-950/35 text-rose-300'
                          : 'border-amber-500/30 bg-amber-950/35 text-amber-300'
                    }`}
                  >
                    {activeMarker.tier} Matchup
                  </span>
                )}
              </div>
              {activeMarker.tacticalNote && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#cfc5b5]">
                  {activeMarker.tacticalNote}
                </p>
              )}
              {activeMarker.detail && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#cfc5b5]">
                  {activeMarker.detail}
                </p>
              )}
              {activeMarker.drops && activeMarker.drops.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[#a3998b]">
                  <span className="font-semibold text-[#d8cfc0]">Drops:</span>
                  {activeMarker.drops.slice(0, 4).map((drop, idx) => (
                    <span
                      key={`${drop}-${idx}`}
                      className="rounded border border-[#c5a059]/15 bg-[#1a1714] px-2 py-0.5 text-[#dfd6c7]"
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
                className="rounded p-1 text-[#8f8577] transition hover:bg-[#1d1915] hover:text-[#efe8db]"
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
