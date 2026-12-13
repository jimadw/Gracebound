import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Flame,
  Gauge,
  MapPin,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import type {
  ApiBoss,
  ApiClass,
  ApiWeapon,
  BuildStats,
  DamageStatKey,
} from '../../types/eldenRing';
import {
  computeOptimalAllocation,
  evaluateBossMatchups,
  getPlaystyleById,
  getPlaystyles,
  type MatchupTier,
} from '../../engine/battleAdvisor';
import {
  DAMAGE_STAT_KEYS,
  SOFT_CAPS,
  STAT_KEYS,
  STAT_LABELS,
} from '../../engine/eldenRingMechanics';
import {
  resolveBossPin,
  resolveWeaponDropPin,
  type ResolvedMapPin,
} from '../../engine/mapResolver';
import { CustomSelect, EntityImage, ErrorBanner, WeaponPicker } from '../common/StateViews';
import { LandsBetweenMap, type MapMarkerItem } from './LandsBetweenMap';

interface BattleAdvisorModeProps {
  weapons: ApiWeapon[];
  bosses: ApiBoss[];
  classes: ApiClass[];
  catalogLoading: boolean;
  catalogError: string | null;
  onRetryCatalog: () => void;
  playstyleId: string;
  onPlaystyleChange: (id: string) => void;
  mainStat: DamageStatKey;
  onMainStatChange: (stat: DamageStatKey) => void;
  selectedWeapon: ApiWeapon | null;
  onSelectWeapon: (weapon: ApiWeapon) => void;
  targetLevel: number;
  onTargetLevelChange: (rl: number) => void;
  highlightedMarkerId: string | null;
  onSelectMarker: (id: string | null) => void;
  customMapPin: ResolvedMapPin | null;
  onSendBuildToRater: (payload: {
    stats: BuildStats;
    startingClass: ApiClass;
    weapon: ApiWeapon | null;
  }) => void;
  focusContextNote: string | null;
  onDismissContextNote: () => void;
}

const RL_PRESETS = [80, 120, 150, 200];

export function BattleAdvisorMode({
  weapons,
  bosses,
  classes,
  catalogLoading,
  catalogError,
  onRetryCatalog,
  playstyleId,
  onPlaystyleChange,
  mainStat,
  onMainStatChange,
  selectedWeapon,
  onSelectWeapon,
  targetLevel,
  onTargetLevelChange,
  highlightedMarkerId,
  onSelectMarker,
  customMapPin,
  onSendBuildToRater,
  focusContextNote,
  onDismissContextNote,
}: BattleAdvisorModeProps) {
  const [activeMatchupTab, setActiveMatchupTab] = useState<MatchupTier>('good');
  const mapSectionRef = useRef<HTMLDivElement>(null);

  const playstyles = useMemo(() => getPlaystyles(), []);
  const playstyle = useMemo(() => getPlaystyleById(playstyleId), [playstyleId]);

  const allocation = useMemo(
    () =>
      computeOptimalAllocation({
        playstyleId,
        mainStat,
        weapon: selectedWeapon,
        targetLevel,
        availableClasses: classes,
      }),
    [playstyleId, mainStat, selectedWeapon, targetLevel, classes]
  );

  const matchups = useMemo(
    () =>
      evaluateBossMatchups({
        apiBosses: bosses,
        playstyleId,
        mainStat,
        weapon: selectedWeapon,
      }),
    [bosses, playstyleId, mainStat, selectedWeapon]
  );

  const mapMarkers: MapMarkerItem[] = useMemo(() => {
    const items: MapMarkerItem[] = [];
    const tiers: MatchupTier[] = ['good', 'neutral', 'bad'];

    for (const tier of tiers) {
      for (const boss of matchups[tier]) {
        const pin = resolveBossPin(boss.name, `${boss.region} ${boss.location}`);
        if (!pin) continue;
        items.push({
          id: pin.id,
          label: boss.name,
          x: pin.x,
          y: pin.y,
          region: pin.region,
          kind: 'boss',
          tier,
          drops: boss.drops,
          tacticalNote: boss.tacticalNote,
          bossRef: boss,
        });
      }
    }

    if (selectedWeapon) {
      const weaponPin = resolveWeaponDropPin(selectedWeapon.name);
      if (weaponPin) {
        items.push({
          id: weaponPin.id,
          label: weaponPin.label,
          x: weaponPin.x,
          y: weaponPin.y,
          region: weaponPin.region,
          kind: 'weapon',
          detail: weaponPin.detail,
        });
      }
    }

    return items;
  }, [matchups, selectedWeapon]);

  const handlePinBossOnMap = (bossName: string, location: string) => {
    const pin = resolveBossPin(bossName, location);
    if (pin) {
      onSelectMarker(pin.id);
      mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const activeBossList = matchups[activeMatchupTab];

  return (
    <section className="space-y-5">
      {catalogError && <ErrorBanner message={catalogError} onRetry={onRetryCatalog} />}

      {focusContextNote && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#d4af37]/40 bg-[#1d1911] px-4 py-2.5 text-xs text-[#f2d885]">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-[#e5c158]" />
            <span>{focusContextNote}</span>
          </div>
          <button
            type="button"
            onClick={onDismissContextNote}
            className="text-slate-400 hover:text-slate-200"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Configuration Control Panel */}
      <div className="rounded-2xl border border-[#262f42] bg-[#121620] p-4 shadow-lg shadow-black/30 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#f1da93]">
              Battle Advisor &amp; Tactical Planner
            </h2>
            <p className="text-xs text-slate-400">
              Combine your playstyle, primary scaling stat, real Fan API weapon, and Rune Level to
              compute optimal stats, boss matchups, and map highlights.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onSendBuildToRater({
                stats: allocation.stats,
                startingClass: allocation.recommendedClass,
                weapon: selectedWeapon,
              })
            }
            className="inline-flex items-center gap-2 rounded-xl border border-[#d4af37]/50 bg-[#d4af37]/15 px-3.5 py-2 text-xs font-semibold text-[#f6e09a] transition hover:bg-[#d4af37]/25"
          >
            <Gauge size={14} />
            Send Allocation to Build Rater
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Playstyle */}
          <div>
            <CustomSelect
              id="advisor-playstyle"
              label="Playstyle"
              value={playstyleId}
              onChange={onPlaystyleChange}
              options={playstyles.map((p) => ({
                value: p.id,
                label: p.name,
                sublabel: p.tagline,
              }))}
            />
            <p className="mt-1.5 text-[11px] leading-snug text-slate-400">{playstyle.tagline}</p>
          </div>

          {/* Main Stat */}
          <div>
            <CustomSelect<DamageStatKey>
              id="advisor-mainstat"
              label="Main Scaling Stat"
              value={mainStat}
              onChange={onMainStatChange}
              options={DAMAGE_STAT_KEYS.map((stat) => ({
                value: stat,
                label: STAT_LABELS[stat].name,
                badge: STAT_LABELS[stat].short,
                sublabel: STAT_LABELS[stat].description,
              }))}
            />
            <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
              {STAT_LABELS[mainStat].description}
            </p>
          </div>

          {/* Weapon Selector */}
          <div>
            <WeaponPicker
              weapons={weapons}
              selectedWeapon={selectedWeapon}
              onSelect={onSelectWeapon}
              loading={catalogLoading}
              label="Equipped Weapon"
            />
            {selectedWeapon && (
              <p className="mt-1.5 text-[11px] text-slate-400">
                Weight: <span className="font-mono-num text-slate-200">{selectedWeapon.weight}</span>
                {selectedWeapon.requiredAttributes.filter((r) => r.amount > 0).length > 0 && (
                  <>
                    {' '}
                    • Req:{' '}
                    <span className="font-mono-num text-slate-200">
                      {selectedWeapon.requiredAttributes
                        .filter((r) => r.amount > 0)
                        .map((r) => `${r.name} ${r.amount}`)
                        .join(', ')}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>

          {/* Target Rune Level */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="advisor-rl-range"
                className="text-xs font-medium uppercase tracking-wider text-slate-400"
              >
                Target Rune Level
              </label>
              <span className="font-mono-num rounded-md border border-[#d4af37]/40 bg-[#1e1a11] px-2 py-0.5 text-xs font-bold text-[#f3d780]">
                RL {allocation.actualLevel}
              </span>
            </div>
            <div className="flex gap-1.5">
              {RL_PRESETS.map((rl) => (
                <button
                  key={rl}
                  type="button"
                  onClick={() => onTargetLevelChange(rl)}
                  className={`font-mono-num flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                    targetLevel === rl
                      ? 'border-[#d4af37]/60 bg-[#d4af37]/20 text-[#f7e19c]'
                      : 'border-[#283146] bg-[#10141d] text-slate-300 hover:border-[#3c4866]'
                  }`}
                >
                  {rl}
                </button>
              ))}
            </div>
            <input
              id="advisor-rl-range"
              type="range"
              min={40}
              max={250}
              step={5}
              value={targetLevel}
              onChange={(e) => onTargetLevelChange(Number(e.target.value))}
              className="er-slider mt-2.5 w-full"
            />
          </div>
        </div>
      </div>

      {/* Row 1: Optimal Stat Allocation + Combat Loop & Tips */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Optimal Stat Allocation */}
        <div className="flex flex-col rounded-2xl border border-[#262f42] bg-[#121620] p-5 shadow-lg shadow-black/30 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222a3c] pb-3.5">
            <div>
              <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#f1da93]">
                <Target size={16} className="text-[#d4af37]" />
                Optimal Stat Allocation
              </h3>
              <p className="text-xs text-slate-400">
                Recommended starting class:{' '}
                <strong className="text-slate-200">{allocation.recommendedClass.name}</strong> (RL{' '}
                {allocation.recommendedClass.level} base)
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-right">
              <div className="rounded-lg bg-[#0d1119] px-2.5 py-1.5">
                <div className="text-[10px] uppercase text-slate-500">Est. HP</div>
                <div className="font-mono-num text-xs font-semibold text-rose-300">
                  {allocation.vitals.hp}
                </div>
              </div>
              <div className="rounded-lg bg-[#0d1119] px-2.5 py-1.5">
                <div className="text-[10px] uppercase text-slate-500">Est. FP</div>
                <div className="font-mono-num text-xs font-semibold text-sky-300">
                  {allocation.vitals.fp}
                </div>
              </div>
              <div className="rounded-lg bg-[#0d1119] px-2.5 py-1.5">
                <div className="text-[10px] uppercase text-slate-500">Stamina</div>
                <div className="font-mono-num text-xs font-semibold text-emerald-300">
                  {allocation.vitals.stamina}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {STAT_KEYS.map((stat) => {
              const value = allocation.stats[stat];
              const base = allocation.recommendedClass.stats[stat];
              const gained = value - base;
              const isPrimary = stat === mainStat;
              const isSecondary = stat === allocation.secondaryStat;
              const cap = SOFT_CAPS[stat].majorCap;
              const barPct = Math.min(100, Math.round((value / 80) * 100));

              return (
                <div key={stat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold ${
                          isPrimary
                            ? 'text-[#f3d780]'
                            : stat === 'vigor'
                              ? 'text-rose-200'
                              : 'text-slate-200'
                        }`}
                      >
                        {STAT_LABELS[stat].name}
                      </span>
                      {isPrimary && (
                        <span className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#f3d780]">
                          Primary
                        </span>
                      )}
                      {isSecondary && (
                        <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-300">
                          Secondary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {gained > 0 && (
                        <span className="font-mono-num text-[11px] text-emerald-400">
                          +{gained}
                        </span>
                      )}
                      <span className="font-mono-num w-8 text-right text-sm font-bold text-slate-100">
                        {value}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#1b2232]">
                    <div
                      style={{ width: `${barPct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        isPrimary
                          ? 'bg-gradient-to-r from-[#b89225] to-[#f3d780]'
                          : stat === 'vigor'
                            ? 'bg-gradient-to-r from-rose-700 to-rose-400'
                            : stat === 'mind'
                              ? 'bg-gradient-to-r from-sky-700 to-sky-400'
                              : stat === 'endurance'
                                ? 'bg-gradient-to-r from-emerald-700 to-emerald-400'
                                : 'bg-slate-500'
                      }`}
                    />
                    {/* Soft-cap guide tick */}
                    <span
                      title={`Major soft cap: ${cap}`}
                      style={{ left: `${Math.min(98, (cap / 80) * 100)}%` }}
                      className="absolute bottom-0 top-0 w-0.5 bg-white/35"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {allocation.notes.length > 0 && (
            <div className="mt-4 space-y-1.5 rounded-xl border border-[#242d40] bg-[#0e121b] p-3 text-xs text-slate-300">
              {allocation.notes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#e5c158]" />
                  <span>{note}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Combat Loop & Tactical Tips */}
        <div className="flex flex-col rounded-2xl border border-[#262f42] bg-[#121620] p-5 shadow-lg shadow-black/30 lg:col-span-6">
          <div className="border-b border-[#222a3c] pb-3.5">
            <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#f1da93]">
              <Flame size={16} className="text-[#d4af37]" />
              Combat Loop &amp; Tactical Execution
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">{playstyle.description}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {playstyle.combatLoop.map((step) => (
              <div
                key={step.phase}
                className="rounded-xl border border-[#242e42] bg-[#0e121b] p-3.5"
              >
                <div className="text-xs font-semibold text-[#e8c96b]">{step.phase}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{step.action}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Key Tactical Tips
            </div>
            <ul className="space-y-1.5">
              {playstyle.tacticalTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                  <Swords size={13} className="mt-0.5 shrink-0 text-[#d4af37]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto pt-4">
            <div className="rounded-xl border border-[#242d40] bg-[#0e121b] p-3">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Recommended Talisman Loadout
              </div>
              <div className="flex flex-wrap gap-1.5">
                {playstyle.recommendedTalismans.map((talisman) => (
                  <span
                    key={talisman}
                    className="rounded-lg border border-[#d4af37]/30 bg-[#1c1a13] px-2.5 py-1 text-[11px] font-medium text-[#f2d885]"
                  >
                    {talisman}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Boss Matchups (Good / Neutral / Bad) + Static Map with % Markers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Categorized Boss Matchups */}
        <div className="flex flex-col rounded-2xl border border-[#262f42] bg-[#121620] p-4 shadow-lg shadow-black/30 sm:p-5 lg:col-span-5">
          <div className="mb-3">
            <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#f1da93]">
              <Compass size={16} className="text-[#d4af37]" />
              Boss Matchups
            </h3>
            <p className="text-xs text-slate-400">
              Live Fan API bosses scored against your playstyle, stat affinity, and weapon damage
              profile.
            </p>
          </div>

          {/* Good / Neutral / Bad Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#242e42] bg-[#0c1018] p-1">
            {(
              [
                {
                  tier: 'good',
                  label: 'Good',
                  count: matchups.good.length,
                  activeCls: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40',
                },
                {
                  tier: 'neutral',
                  label: 'Neutral',
                  count: matchups.neutral.length,
                  activeCls: 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40',
                },
                {
                  tier: 'bad',
                  label: 'Bad',
                  count: matchups.bad.length,
                  activeCls: 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40',
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.tier}
                type="button"
                onClick={() => setActiveMatchupTab(tab.tier)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  activeMatchupTab === tab.tier
                    ? tab.activeCls
                    : 'text-slate-400 hover:bg-[#161c29] hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono-num rounded bg-black/35 px-1.5 py-0.5 text-[10px]">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Matchup Cards List */}
          <div className="mt-3 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
            {activeBossList.length === 0 ? (
              <div className="rounded-xl border border-[#232c3f] bg-[#0e121b] p-6 text-center text-xs text-slate-400">
                <ShieldAlert size={20} className="mx-auto mb-2 text-slate-500" />
                No bosses fall into the {activeMatchupTab} tier for this build configuration.
              </div>
            ) : (
              activeBossList.map((boss) => {
                const pin = resolveBossPin(boss.name, `${boss.region} ${boss.location}`);
                const isPinned = pin !== null && highlightedMarkerId === pin.id;
                return (
                  <div
                    key={boss.id}
                    className={`rounded-xl border p-3 transition ${
                      isPinned
                        ? 'border-[#d4af37]/65 bg-[#1d1a12]'
                        : 'border-[#252e42] bg-[#0f131d] hover:border-[#36425d]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <EntityImage src={boss.image} alt={boss.name} kind="bosses" size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="truncate text-xs font-semibold text-slate-100 sm:text-sm">
                            {boss.name}
                          </h4>
                          {pin && (
                            <button
                              type="button"
                              onClick={() => handlePinBossOnMap(boss.name, boss.location)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#2c364d] bg-[#161d2b] px-2 py-1 text-[10px] font-semibold text-[#e8c96b] transition hover:border-[#d4af37]/50"
                            >
                              <MapPin size={11} />
                              Map
                            </button>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {boss.region} • HP:{' '}
                          <span className="font-mono-num text-slate-300">{boss.healthPoints}</span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-200">
                          {boss.reason}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {boss.tacticalNote}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Static Map Column */}
        <div ref={mapSectionRef} className="lg:col-span-7">
          <LandsBetweenMap
            markers={mapMarkers}
            highlightedMarkerId={highlightedMarkerId}
            customPin={customMapPin}
            onSelectMarker={onSelectMarker}
          />
        </div>
      </div>
    </section>
  );
}
