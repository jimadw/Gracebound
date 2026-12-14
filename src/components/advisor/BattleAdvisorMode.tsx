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
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#c5a059]/40 bg-[#1d1811] px-4 py-2.5 text-xs text-[#ecd6a0]">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-[#c5a059]" />
            <span>{focusContextNote}</span>
          </div>
          <button
            type="button"
            onClick={onDismissContextNote}
            className="shrink-0 text-[#9b9183] hover:text-[#efe8db]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Configuration Control Panel */}
      <div className="rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#c5a059]/15 pb-3.5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#ead5a1]">
              Battle Advisor &amp; Tactical Planner
            </h2>
            <p className="mt-0.5 text-xs text-[#9b9183]">
              Configure your playstyle, primary stat, armament, and target Rune Level for optimal
              allocations, boss matchups, and map highlights.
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
            className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#c5a059]/45 bg-[#241e15] px-3.5 py-2 text-xs font-semibold text-[#f2dfa9] transition hover:bg-[#2f271b]"
          >
            <Gauge size={14} />
            Send to Build Rater
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="er-landscape-controls grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Playstyle */}
          <div className="min-w-0">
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
            <p className="mt-1.5 text-[11px] leading-snug text-[#9b9183]">{playstyle.tagline}</p>
          </div>

          {/* Main Stat */}
          <div className="min-w-0">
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
            <p className="mt-1.5 text-[11px] leading-snug text-[#9b9183]">
              {STAT_LABELS[mainStat].description}
            </p>
          </div>

          {/* Weapon Selector */}
          <div className="min-w-0">
            <WeaponPicker
              weapons={weapons}
              selectedWeapon={selectedWeapon}
              onSelect={onSelectWeapon}
              loading={catalogLoading}
              label="Equipped Weapon"
            />
            {selectedWeapon && (
              <p className="mt-1.5 text-[11px] text-[#9b9183]">
                Weight:{' '}
                <span className="font-mono-num text-[#dfd6c7]">{selectedWeapon.weight}</span>
                {selectedWeapon.requiredAttributes.filter((r) => r.amount > 0).length > 0 && (
                  <>
                    {' '}
                    · Req:{' '}
                    <span className="font-mono-num text-[#dfd6c7]">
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
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="advisor-rl-range"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a3998b]"
              >
                Target Rune Level
              </label>
              <span className="font-mono-num rounded border border-[#c5a059]/40 bg-[#1e1a14] px-2 py-0.5 text-xs font-bold text-[#ead5a1]">
                RL {allocation.actualLevel}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {RL_PRESETS.map((rl) => (
                <button
                  key={rl}
                  type="button"
                  onClick={() => onTargetLevelChange(rl)}
                  className={`font-mono-num min-h-[34px] rounded border py-1 text-xs font-semibold transition ${
                    targetLevel === rl
                      ? 'border-[#c5a059]/60 bg-[#251f16] text-[#f2dfa9]'
                      : 'border-[#c5a059]/18 bg-[#0f0d0b] text-[#bdb3a4] hover:border-[#c5a059]/40'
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

      {/* Row 1: Optimal Stat Allocation + Combat Loop & Tips (2-col in desktop & mobile landscape) */}
      <div className="er-landscape-2col grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Optimal Stat Allocation */}
        <div className="flex min-w-0 flex-col rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c5a059]/15 pb-3.5">
            <div>
              <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#ead5a1]">
                <Target size={15} className="text-[#c5a059]" />
                Optimal Stat Allocation
              </h3>
              <p className="mt-0.5 text-xs text-[#9b9183]">
                Recommended origin:{' '}
                <strong className="text-[#efe8db]">{allocation.recommendedClass.name}</strong>{' '}
                <span className="font-mono-num">(RL {allocation.recommendedClass.level})</span>
              </p>
            </div>
            <div className="flex items-center divide-x divide-[#c5a059]/18 text-right">
              <div className="pr-3">
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">HP</div>
                <div className="font-mono-num text-xs font-semibold text-rose-300">
                  {allocation.vitals.hp}
                </div>
              </div>
              <div className="px-3">
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">FP</div>
                <div className="font-mono-num text-xs font-semibold text-sky-300">
                  {allocation.vitals.fp}
                </div>
              </div>
              <div className="pl-3">
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">Stam</div>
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
                            ? 'text-[#f0dca8]'
                            : stat === 'vigor'
                              ? 'text-rose-200'
                              : 'text-[#dfd6c7]'
                        }`}
                      >
                        {STAT_LABELS[stat].name}
                      </span>
                      {isPrimary && (
                        <span className="rounded border border-[#c5a059]/35 bg-[#241e15] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#e2c484]">
                          Primary
                        </span>
                      )}
                      {isSecondary && (
                        <span className="rounded border border-amber-400/25 bg-amber-950/30 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-200">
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
                      <span className="font-mono-num w-8 text-right text-sm font-bold text-[#efe8db]">
                        {value}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-1.5 w-full overflow-hidden rounded-sm bg-[#231f1a]">
                    <div
                      style={{ width: `${barPct}%` }}
                      className={`h-full transition-all duration-300 ${
                        isPrimary
                          ? 'bg-gradient-to-r from-[#9e7c38] to-[#e2c484]'
                          : stat === 'vigor'
                            ? 'bg-gradient-to-r from-rose-800 to-rose-400'
                            : stat === 'mind'
                              ? 'bg-gradient-to-r from-sky-800 to-sky-400'
                              : stat === 'endurance'
                                ? 'bg-gradient-to-r from-emerald-800 to-emerald-400'
                                : 'bg-[#6b6256]'
                      }`}
                    />
                    <span
                      title={`Major soft cap: ${cap}`}
                      style={{ left: `${Math.min(98, (cap / 80) * 100)}%` }}
                      className="absolute bottom-0 top-0 w-0.5 bg-[#efe8db]/40"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {allocation.notes.length > 0 && (
            <div className="mt-4 space-y-1.5 border-t border-[#c5a059]/15 pt-3.5 text-xs text-[#cfc5b5]">
              {allocation.notes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#c5a059]" />
                  <span>{note}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Combat Loop & Tactical Tips (Clean Editorial Dividers, Zero Box-in-Box) */}
        <div className="flex min-w-0 flex-col rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5 lg:col-span-6">
          <div className="border-b border-[#c5a059]/15 pb-3.5">
            <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#ead5a1]">
              <Flame size={15} className="text-[#c5a059]" />
              Combat Loop &amp; Tactical Execution
            </h3>
            <p className="mt-0.5 text-xs text-[#9b9183]">{playstyle.description}</p>
          </div>

          <div className="divide-y divide-[#c5a059]/12">
            {playstyle.combatLoop.map((step) => (
              <div key={step.phase} className="py-2.5">
                <div className="font-display text-xs font-semibold text-[#dfc07b]">
                  {step.phase}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#d6cdbe]">{step.action}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 border-t border-[#c5a059]/15 pt-3.5">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
              Key Tactical Notes
            </div>
            <ul className="space-y-1.5">
              {playstyle.tacticalTips.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#cfc5b5]"
                >
                  <Swords size={12} className="mt-0.5 shrink-0 text-[#c5a059]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto border-t border-[#c5a059]/15 pt-3.5">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b9183]">
              Recommended Talisman Loadout
            </div>
            <div className="flex flex-wrap gap-1.5">
              {playstyle.recommendedTalismans.map((talisman) => (
                <span
                  key={talisman}
                  className="rounded border border-[#c5a059]/28 bg-[#1c1812] px-2.5 py-1 text-[11px] font-medium text-[#ead5a1]"
                >
                  {talisman}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Boss Matchups + Static Map (2-col in desktop & mobile landscape) */}
      <div className="er-landscape-2col grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Categorized Boss Matchups */}
        <div className="flex min-w-0 flex-col rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3">
            <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[#ead5a1]">
              <Compass size={15} className="text-[#c5a059]" />
              Boss Matchups
            </h3>
            <p className="mt-0.5 text-xs text-[#9b9183]">
              Evaluated against your playstyle, scaling affinity, and weapon damage types.
            </p>
          </div>

          {/* Good / Neutral / Bad Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded border border-[#c5a059]/20 bg-[#0d0b09] p-1">
            {(
              [
                {
                  tier: 'good',
                  label: 'Good',
                  count: matchups.good.length,
                  activeCls: 'bg-emerald-950/60 text-emerald-300 ring-1 ring-emerald-500/40',
                },
                {
                  tier: 'neutral',
                  label: 'Neutral',
                  count: matchups.neutral.length,
                  activeCls: 'bg-amber-950/60 text-amber-300 ring-1 ring-amber-500/40',
                },
                {
                  tier: 'bad',
                  label: 'Bad',
                  count: matchups.bad.length,
                  activeCls: 'bg-rose-950/60 text-rose-300 ring-1 ring-rose-500/40',
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.tier}
                type="button"
                onClick={() => setActiveMatchupTab(tab.tier)}
                className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded py-1.5 text-xs font-semibold transition ${
                  activeMatchupTab === tab.tier
                    ? tab.activeCls
                    : 'text-[#9b9183] hover:bg-[#1a1714] hover:text-[#efe8db]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono-num rounded bg-black/35 px-1.5 py-0.5 text-[10px]">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Clean Hairline-Divided Matchup List (reduced box-in-box clutter) */}
          <div className="mt-3 max-h-[540px] divide-y divide-[#c5a059]/14 overflow-y-auto pr-1">
            {activeBossList.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#9b9183]">
                <ShieldAlert size={20} className="mx-auto mb-2 text-[#787064]" />
                No bosses fall into the {activeMatchupTab} tier for this configuration.
              </div>
            ) : (
              activeBossList.map((boss) => {
                const pin = resolveBossPin(boss.name, `${boss.region} ${boss.location}`);
                const isPinned = pin !== null && highlightedMarkerId === pin.id;
                return (
                  <div
                    key={boss.id}
                    className={`py-3 transition ${
                      isPinned ? 'bg-[#1f1a13] px-2.5 -mx-2.5 rounded' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <EntityImage src={boss.image} alt={boss.name} kind="bosses" size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display truncate text-xs font-semibold text-[#efe8db] sm:text-sm">
                            {boss.name}
                          </h4>
                          {pin && (
                            <button
                              type="button"
                              onClick={() => handlePinBossOnMap(boss.name, boss.location)}
                              className="inline-flex shrink-0 items-center gap-1 rounded border border-[#c5a059]/30 bg-[#1a1714] px-2 py-1 text-[10px] font-semibold text-[#dfc07b] transition hover:border-[#c5a059]/60"
                            >
                              <MapPin size={11} />
                              Map
                            </button>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#9b9183]">
                          {boss.region} · HP:{' '}
                          <span className="font-mono-num text-[#d8cfc0]">{boss.healthPoints}</span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-[#e5dccd]">
                          {boss.reason}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#9b9183]">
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
        <div ref={mapSectionRef} className="min-w-0 lg:col-span-7">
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
