import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Gauge,
  Info,
  Minus,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Undo2,
  Wand2,
} from 'lucide-react';
import type { ApiClass, ApiWeapon, BuildStats, StatKey } from '../../types/eldenRing';
import {
  getSoftCapStatus,
  SOFT_CAPS,
  STAT_KEYS,
  STAT_LABELS,
} from '../../engine/eldenRingMechanics';
import { computeSuggestedFix, rateBuild } from '../../engine/buildRater';
import { CustomSelect, ErrorBanner, WeaponPicker } from '../common/StateViews';

interface BuildRaterModeProps {
  weapons: ApiWeapon[];
  classes: ApiClass[];
  catalogLoading: boolean;
  catalogError: string | null;
  onRetryCatalog: () => void;
  startingClass: ApiClass;
  onClassChange: (cls: ApiClass) => void;
  stats: BuildStats;
  onStatsChange: (stats: BuildStats) => void;
  selectedWeapon: ApiWeapon | null;
  onSelectWeapon: (weapon: ApiWeapon) => void;
}

export function BuildRaterMode({
  weapons,
  classes,
  catalogLoading,
  catalogError,
  onRetryCatalog,
  startingClass,
  onClassChange,
  stats,
  onStatsChange,
  selectedWeapon,
  onSelectWeapon,
}: BuildRaterModeProps) {
  const [twoHanded, setTwoHanded] = useState(false);
  const [previousStats, setPreviousStats] = useState<BuildStats | null>(null);
  const [lastFixSummary, setLastFixSummary] = useState<string | null>(null);

  const rating = useMemo(
    () =>
      rateBuild({
        stats,
        startingClass,
        weapon: selectedWeapon,
        twoHanded,
      }),
    [stats, startingClass, selectedWeapon, twoHanded]
  );

  const suggestedFix = useMemo(
    () =>
      computeSuggestedFix({
        stats,
        startingClass,
        weapon: selectedWeapon,
        twoHanded,
      }),
    [stats, startingClass, selectedWeapon, twoHanded]
  );

  const updateStat = (stat: StatKey, rawValue: number) => {
    const min = startingClass.stats[stat];
    const clamped = Math.max(
      min,
      Math.min(99, Math.round(Number.isFinite(rawValue) ? rawValue : min))
    );
    setLastFixSummary(null);
    onStatsChange({
      ...stats,
      [stat]: clamped,
    });
  };

  const handleClassSelect = (className: string) => {
    const nextClass = classes.find((c) => c.name === className);
    if (!nextClass) return;
    const clampedStats: BuildStats = { ...stats };
    for (const key of STAT_KEYS) {
      clampedStats[key] = Math.max(nextClass.stats[key], Math.min(99, stats[key]));
    }
    setPreviousStats(null);
    setLastFixSummary(null);
    onClassChange(nextClass);
    onStatsChange(clampedStats);
  };

  const handleResetToClass = () => {
    setPreviousStats({ ...stats });
    setLastFixSummary(`Reset attributes to ${startingClass.name} starting baseline.`);
    onStatsChange({ ...startingClass.stats });
  };

  const handleApplyFix = () => {
    if (suggestedFix.changes.length === 0) return;
    setPreviousStats({ ...stats });
    onStatsChange(suggestedFix.fixedStats);
    setLastFixSummary(suggestedFix.summary);
  };

  const handleUndoFix = () => {
    if (!previousStats) return;
    onStatsChange(previousStats);
    setPreviousStats(null);
    setLastFixSummary(null);
  };

  const gradeColors: Record<string, string> = {
    S: 'border-[#c5a059]/75 bg-[#251f15] text-[#f5e3ba]',
    A: 'border-emerald-500/50 bg-emerald-950/35 text-emerald-300',
    B: 'border-sky-500/45 bg-sky-950/35 text-sky-300',
    C: 'border-amber-500/45 bg-amber-950/35 text-amber-300',
    D: 'border-orange-500/45 bg-orange-950/35 text-orange-300',
    F: 'border-rose-500/50 bg-rose-950/35 text-rose-300',
  };

  return (
    <section className="space-y-5">
      {catalogError && <ErrorBanner message={catalogError} onRetry={onRetryCatalog} />}

      {/* 2-column in desktop & mobile landscape */}
      <div className="er-landscape-2col grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Build Configuration & 8 Attribute Controls */}
        <div className="min-w-0 space-y-5 lg:col-span-7">
          {/* Class + Weapon + Rune Level Header Card */}
          <div className="rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#c5a059]/15 pb-3.5">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#ead5a1]">
                  Build Rater &amp; Soft-Cap Optimizer
                </h2>
                <p className="mt-0.5 text-xs text-[#9b9183]">
                  Enforces starting class floors, 99 hard caps, and live weapon requirement checks.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="rounded border border-[#c5a059]/40 bg-[#1d1913] px-3 py-1.5 text-center">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#a3998b]">
                    Rune Level
                  </div>
                  <div className="font-mono-num text-lg font-bold leading-tight text-[#f2dfa9]">
                    {rating.runeLevel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetToClass}
                  title="Reset all stats to Starting Class base values"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded border border-[#c5a059]/25 bg-[#1a1714] px-3 py-2 text-xs font-semibold text-[#dfd6c7] transition hover:border-[#c5a059]/50 hover:text-[#f2dfa9]"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <CustomSelect
                  id="rater-class"
                  label="Starting Class (Floor Caps)"
                  value={startingClass.name}
                  onChange={handleClassSelect}
                  options={classes.map((cls) => ({
                    value: cls.name,
                    label: cls.name,
                    badge: `RL ${cls.level}`,
                    sublabel: `VIG ${cls.stats.vigor} · STR ${cls.stats.strength} · DEX ${cls.stats.dexterity} · INT ${cls.stats.intelligence} · FAI ${cls.stats.faith}`,
                  }))}
                />
                <p className="mt-1.5 text-[11px] text-[#9b9183]">
                  Attributes cannot drop below {startingClass.name} minimums or exceed 99.
                </p>
              </div>

              <div className="min-w-0">
                <WeaponPicker
                  weapons={weapons}
                  selectedWeapon={selectedWeapon}
                  onSelect={onSelectWeapon}
                  loading={catalogLoading}
                  label="Equipped Weapon"
                />
                <label className="mt-2.5 inline-flex cursor-pointer select-none items-center gap-2 text-xs text-[#cfc5b5] transition-colors hover:text-[#efe8db]">
                  <input
                    type="checkbox"
                    checked={twoHanded}
                    onChange={(e) => setTwoHanded(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition peer-focus-visible:ring-1 peer-focus-visible:ring-[#c5a059]/60 ${
                      twoHanded
                        ? 'border-[#c5a059] bg-[#262016] text-[#f2dfa9]'
                        : 'border-[#c5a059]/35 bg-[#0f0d0b] text-transparent'
                    }`}
                  >
                    <Check size={11} strokeWidth={2.75} />
                  </span>
                  <span>Two-Handing Weapon (+50% effective Strength)</span>
                </label>
              </div>
            </div>

            {/* Clean Hairline Weapon Requirement Check Strip (no nested box) */}
            {selectedWeapon && (
              <div className="mt-4 border-t border-[#c5a059]/15 pt-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#efe8db]">
                    <Swords size={13} className="text-[#c5a059]" />
                    <span className="font-display">{selectedWeapon.name} Requirements</span>
                  </div>
                  {rating.weaponCheck.allMet ? (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-950/35 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 size={12} />
                      All Requirements Met
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-950/35 px-2 py-0.5 text-[11px] font-semibold text-rose-300">
                      <AlertCircle size={12} />
                      Missing {rating.weaponCheck.totalDeficit} Point
                      {rating.weaponCheck.totalDeficit === 1 ? '' : 's'}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {rating.weaponCheck.items.length > 0 ? (
                    rating.weaponCheck.items.map((req) => (
                      <div
                        key={req.stat}
                        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs ${
                          req.met
                            ? 'border-emerald-500/30 bg-emerald-950/25 text-emerald-200'
                            : 'border-rose-500/45 bg-rose-950/35 text-rose-200'
                        }`}
                      >
                        <span className="font-semibold">{STAT_LABELS[req.stat].short}</span>
                        <span className="font-mono-num">
                          {req.effectiveValue}/{req.required}
                        </span>
                        {!req.met && (
                          <span className="font-mono-num text-[11px] font-bold text-rose-300">
                            (-{req.deficit})
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-[#9b9183]">
                      This armament has no minimum attribute requirements.
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 8 Interactive Attribute Rows — Clean Horizontal Dividers instead of 8 Nested Boxes */}
          <div className="rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5">
            <div className="mb-2 flex items-center justify-between border-b border-[#c5a059]/15 pb-3">
              <h3 className="font-display text-base font-semibold text-[#ead5a1]">
                Attribute Allocation
              </h3>
              <span className="text-[11px] text-[#9b9183]">
                Range: <span className="font-mono-num text-[#dfd6c7]">Class Min – 99</span>
              </span>
            </div>

            <div className="divide-y divide-[#c5a059]/12">
              {STAT_KEYS.map((stat) => {
                const value = stats[stat];
                const min = startingClass.stats[stat];
                const softStatus = getSoftCapStatus(stat, value);
                const capInfo = SOFT_CAPS[stat];

                const badgeStyle =
                  softStatus.tier === 'diminishing'
                    ? 'border-rose-500/40 bg-rose-950/35 text-rose-300'
                    : softStatus.tier === 'softcap'
                      ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-300'
                      : softStatus.tier === 'growing'
                        ? 'border-amber-500/35 bg-amber-950/25 text-amber-200'
                        : 'border-[#c5a059]/18 bg-[#1a1714] text-[#9b9183]';

                return (
                  <div key={stat} className="py-3 first:pt-2 last:pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-24 text-sm font-semibold text-[#efe8db]">
                          {STAT_LABELS[stat].name}
                        </span>
                        <span
                          title={softStatus.detail}
                          className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${badgeStyle}`}
                        >
                          {softStatus.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num mr-1 text-[10px] text-[#787064]">
                          Min {min}
                        </span>
                        <button
                          type="button"
                          disabled={value <= min}
                          onClick={() => updateStat(stat, value - 1)}
                          aria-label={`Decrease ${STAT_LABELS[stat].name}`}
                          className="flex h-8 w-8 items-center justify-center rounded border border-[#c5a059]/25 bg-[#1a1714] text-[#efe8db] transition hover:border-[#c5a059]/55 disabled:opacity-35"
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="number"
                          min={min}
                          max={99}
                          value={value}
                          aria-label={`${STAT_LABELS[stat].name} level`}
                          onChange={(e) => updateStat(stat, Number(e.target.value))}
                          className="er-num-input font-mono-num h-8 w-14 rounded border border-[#c5a059]/25 bg-[#0f0d0b] px-1 text-center text-sm font-bold text-[#efe8db] focus:border-[#c5a059] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={value >= 99}
                          onClick={() => updateStat(stat, value + 1)}
                          aria-label={`Increase ${STAT_LABELS[stat].name}`}
                          className="flex h-8 w-8 items-center justify-center rounded border border-[#c5a059]/25 bg-[#1a1714] text-[#efe8db] transition hover:border-[#c5a059]/55 disabled:opacity-35"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="range"
                        min={min}
                        max={99}
                        value={value}
                        aria-label={`${STAT_LABELS[stat].name} slider`}
                        onChange={(e) => updateStat(stat, Number(e.target.value))}
                        className="er-slider flex-1"
                      />
                      <span className="font-mono-num shrink-0 text-[10px] text-[#8f8577]">
                        Caps: {capInfo.firstCap}/{capInfo.hardPracticalCap}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Grade, Sub-Scores, Actionable Suggestions & Apply Suggested Fix */}
        <div className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:col-span-5">
          {/* Overall Score & Vitals Card */}
          <div className="rounded-md border border-[#c5a059]/28 bg-[#13110f] p-4 shadow-xl shadow-black/45 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a3998b]">
                  <Gauge size={13} className="text-[#c5a059]" />
                  Overall Build Rating
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono-num text-4xl font-bold text-[#f5efe3]">
                    {rating.overallScore}
                  </span>
                  <span className="text-sm font-medium text-[#8f8577]">/ 100</span>
                </div>
                <p className="mt-1 text-xs text-[#9b9183]">
                  Evaluated for <strong className="font-mono-num text-[#efe8db]">RL {rating.runeLevel}</strong>{' '}
                  {selectedWeapon ? `with ${selectedWeapon.name}` : 'general balance'}
                </p>
              </div>

              <div
                aria-label={`Build grade ${rating.grade}`}
                className={`font-display flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-md border-2 ${
                  gradeColors[rating.grade]
                }`}
              >
                <span className="text-3xl font-bold leading-none">{rating.grade}</span>
                <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] opacity-80">
                  Grade
                </span>
              </div>
            </div>

            {/* Clean Hairline Derived Vitals Strip */}
            <div className="mt-4 grid grid-cols-4 divide-x divide-[#c5a059]/15 border-y border-[#c5a059]/15 py-2.5 text-center">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">HP</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-rose-300">
                  {rating.vitals.hp}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">FP</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-sky-300">
                  {rating.vitals.fp}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">Stam</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-emerald-300">
                  {rating.vitals.stamina}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#8f8577]">Load</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-[#e2c484]">
                  {rating.vitals.equipLoad}
                </div>
              </div>
            </div>

            {/* Three Sub-Scores */}
            <div className="mt-4 space-y-3">
              {[
                {
                  label: 'Survivability',
                  score: rating.subScores.survivability,
                  icon: Shield,
                  hint: 'Vigor breakpoints & Endurance load margin',
                },
                {
                  label: 'Weapon Synergy',
                  score: rating.subScores.weaponSynergy,
                  icon: Swords,
                  hint: 'Requirement check & primary scaling focus',
                },
                {
                  label: 'Stat Efficiency',
                  score: rating.subScores.statEfficiency,
                  icon: Sparkles,
                  hint: 'Soft-cap discipline & minimal wasted points',
                },
              ].map((sub) => {
                const SubIcon = sub.icon;
                const barTone =
                  sub.score >= 82
                    ? 'bg-emerald-400'
                    : sub.score >= 62
                      ? 'bg-amber-400'
                      : 'bg-rose-400';
                return (
                  <div key={sub.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-[#e6ddd0]">
                        <SubIcon size={13} className="text-[#c5a059]" />
                        <span>{sub.label}</span>
                      </div>
                      <span className="font-mono-num font-bold text-[#efe8db]">{sub.score}/100</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#231f1a]">
                      <div
                        style={{ width: `${sub.score}%` }}
                        className={`h-full transition-all duration-300 ${barTone}`}
                      />
                    </div>
                    <div className="text-[11px] text-[#8f8577]">{sub.hint}</div>
                  </div>
                );
              })}
            </div>

            {/* Apply Suggested Fix Action Bar */}
            <div className="mt-5 space-y-2.5 border-t border-[#c5a059]/18 pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={suggestedFix.changes.length === 0}
                  onClick={handleApplyFix}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-md border border-[#c5a059]/60 bg-[#262016] px-4 py-2 text-xs font-semibold text-[#f5e3ba] transition hover:bg-[#32291c] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Wand2 size={14} />
                  {suggestedFix.changes.length === 0
                    ? 'Build Already Optimal'
                    : 'Apply Suggested Fix'}
                </button>
                {previousStats && (
                  <button
                    type="button"
                    onClick={handleUndoFix}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#c5a059]/25 bg-[#1a1714] px-3.5 py-2 text-xs font-semibold text-[#e6ddd0] transition hover:border-[#c5a059]/50"
                  >
                    <Undo2 size={13} />
                    Undo
                  </button>
                )}
              </div>

              {suggestedFix.changes.length > 0 && (
                <p className="text-[11px] leading-relaxed text-[#9b9183]">
                  <strong className="text-[#d8cfc0]">Preview:</strong> {suggestedFix.summary}
                </p>
              )}

              {lastFixSummary && (
                <div className="rounded border border-emerald-500/30 bg-emerald-950/25 px-3 py-2 text-xs text-emerald-200">
                  {lastFixSummary}
                </div>
              )}
            </div>
          </div>

          {/* Actionable Improvement Suggestions — Clean Hairline Dividers */}
          <div className="rounded-md border border-[#c5a059]/22 bg-[#13110f] p-4 sm:p-5">
            <h3 className="font-display border-b border-[#c5a059]/15 pb-3 text-base font-semibold text-[#ead5a1]">
              Actionable Suggestions
            </h3>
            <div className="divide-y divide-[#c5a059]/14">
              {rating.suggestions.map((item) => {
                const Icon =
                  item.severity === 'critical'
                    ? AlertCircle
                    : item.severity === 'warning'
                      ? AlertTriangle
                      : Info;
                const iconColor =
                  item.severity === 'critical'
                    ? 'text-rose-400'
                    : item.severity === 'warning'
                      ? 'text-amber-400'
                      : 'text-[#c5a059]';
                const titleColor =
                  item.severity === 'critical'
                    ? 'text-rose-200'
                    : item.severity === 'warning'
                      ? 'text-amber-200'
                      : 'text-[#efe8db]';

                return (
                  <div key={item.id} className="py-3 first:pt-3 last:pb-1">
                    <div className="flex items-start gap-2.5">
                      <Icon size={15} className={`mt-0.5 shrink-0 ${iconColor}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className={`text-xs font-semibold ${titleColor}`}>{item.title}</span>
                          <span className="text-[10px] font-medium uppercase tracking-wider text-[#8f8577]">
                            {item.category}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#a89f91]">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
