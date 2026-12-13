import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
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
    const clamped = Math.max(min, Math.min(99, Math.round(Number.isFinite(rawValue) ? rawValue : min)));
    setLastFixSummary(null);
    onStatsChange({
      ...stats,
      [stat]: clamped,
    });
  };

  const handleClassSelect = (className: string) => {
    const nextClass = classes.find((c) => c.name === className);
    if (!nextClass) return;
    // Clamp existing stats up to new class minimums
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
    S: 'border-[#f3d780]/70 bg-[#d4af37]/20 text-[#f9e5a2]',
    A: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300',
    B: 'border-sky-400/50 bg-sky-500/15 text-sky-300',
    C: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
    D: 'border-orange-400/50 bg-orange-500/15 text-orange-300',
    F: 'border-rose-400/50 bg-rose-500/15 text-rose-300',
  };

  return (
    <section className="space-y-5">
      {catalogError && <ErrorBanner message={catalogError} onRetry={onRetryCatalog} />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Interactive Stat Editor & Weapon Requirements */}
        <div className="space-y-5 lg:col-span-7">
          {/* Class + Weapon + Rune Level Header Card */}
          <div className="rounded-2xl border border-[#262f42] bg-[#121620] p-4 shadow-lg shadow-black/30 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#f1da93]">
                  Build Rater &amp; Soft-Cap Optimizer
                </h2>
                <p className="text-xs text-slate-400">
                  Enforces authentic Elden Ring class minimums, 99 hard caps, and live Fan API
                  weapon checks.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="rounded-xl border border-[#d4af37]/45 bg-[#1e1a11] px-3.5 py-1.5 text-center">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Rune Level
                  </div>
                  <div className="font-mono-num text-lg font-bold leading-tight text-[#f5dfa0]">
                    {rating.runeLevel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetToClass}
                  title="Reset all stats to Starting Class base values"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#161c2a] px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-[#d4af37]/45 hover:text-[#f2d885]"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Starting Class */}
              <div>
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
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Stats cannot drop below {startingClass.name} minimums or exceed 99.
                </p>
              </div>

              {/* Equipped Weapon */}
              <div>
                <WeaponPicker
                  weapons={weapons}
                  selectedWeapon={selectedWeapon}
                  onSelect={onSelectWeapon}
                  loading={catalogLoading}
                  label="Equipped Weapon"
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={twoHanded}
                    onChange={(e) => setTwoHanded(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#333f59] bg-[#0e121b] accent-[#d4af37]"
                  />
                  <span>Two-Handing Weapon (+50% effective Strength)</span>
                </label>
              </div>
            </div>

            {/* Live Weapon Requirement Check Strip */}
            {selectedWeapon && (
              <div className="mt-4 rounded-xl border border-[#252e42] bg-[#0d1119] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <Swords size={14} className="text-[#e5c158]" />
                    <span>{selectedWeapon.name} Requirements</span>
                  </div>
                  {rating.weaponCheck.allMet ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 size={12} />
                      All Requirements Met
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                      <AlertCircle size={12} />
                      Missing {rating.weaponCheck.totalDeficit} Attribute Point
                      {rating.weaponCheck.totalDeficit === 1 ? '' : 's'}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {rating.weaponCheck.items.length > 0 ? (
                    rating.weaponCheck.items.map((req) => (
                      <div
                        key={req.stat}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${
                          req.met
                            ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                            : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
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
                    <span className="text-xs text-slate-400">
                      This weapon has no minimum attribute requirements.
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 8 Interactive Attribute Sliders with Hard Caps & Soft-Cap Indicators */}
          <div className="rounded-2xl border border-[#262f42] bg-[#121620] p-4 shadow-lg shadow-black/30 sm:p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#f1da93]">
                Attribute Allocation
              </h3>
              <span className="text-[11px] text-slate-400">
                Range: <span className="font-mono-num text-slate-200">Class Min – 99</span>
              </span>
            </div>

            <div className="space-y-3">
              {STAT_KEYS.map((stat) => {
                const value = stats[stat];
                const min = startingClass.stats[stat];
                const softStatus = getSoftCapStatus(stat, value);
                const capInfo = SOFT_CAPS[stat];

                const badgeStyle =
                  softStatus.tier === 'diminishing'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    : softStatus.tier === 'softcap'
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : softStatus.tier === 'growing'
                        ? 'border-amber-400/35 bg-amber-500/10 text-amber-300'
                        : 'border-[#2b3449] bg-[#161c29] text-slate-400';

                return (
                  <div
                    key={stat}
                    className="rounded-xl border border-[#232c3f] bg-[#0e121b] p-3 transition hover:border-[#323e59]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-24 text-sm font-semibold text-slate-100">
                          {STAT_LABELS[stat].name}
                        </span>
                        <span
                          title={softStatus.detail}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeStyle}`}
                        >
                          {softStatus.label}
                        </span>
                      </div>

                      {/* Stepper + numeric input */}
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num mr-1 text-[10px] text-slate-500">
                          Min {min}
                        </span>
                        <button
                          type="button"
                          disabled={value <= min}
                          onClick={() => updateStat(stat, value - 1)}
                          aria-label={`Decrease ${STAT_LABELS[stat].name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#2b354b] bg-[#151b28] text-slate-200 transition hover:border-[#d4af37]/50 disabled:opacity-35"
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
                          className="font-mono-num h-7 w-14 rounded-lg border border-[#2b354b] bg-[#121722] text-center text-sm font-bold text-slate-100 focus:border-[#d4af37] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={value >= 99}
                          onClick={() => updateStat(stat, value + 1)}
                          aria-label={`Increase ${STAT_LABELS[stat].name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#2b354b] bg-[#151b28] text-slate-200 transition hover:border-[#d4af37]/50 disabled:opacity-35"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-3">
                      <input
                        type="range"
                        min={min}
                        max={99}
                        value={value}
                        aria-label={`${STAT_LABELS[stat].name} slider`}
                        onChange={(e) => updateStat(stat, Number(e.target.value))}
                        className="er-slider flex-1"
                      />
                      <span className="font-mono-num shrink-0 text-[10px] text-slate-500">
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
        <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">
          {/* Overall Score & Vitals Card */}
          <div className="rounded-2xl border border-[#2a3449] bg-[#121620] p-5 shadow-xl shadow-black/40">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Gauge size={14} className="text-[#d4af37]" />
                  Overall Build Rating
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono-num text-4xl font-bold text-slate-50">
                    {rating.overallScore}
                  </span>
                  <span className="text-sm font-medium text-slate-400">/ 100</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Evaluated for <strong className="text-slate-200">RL {rating.runeLevel}</strong>{' '}
                  {selectedWeapon ? `with ${selectedWeapon.name}` : 'general balance'}
                </p>
              </div>

              {/* Letter Grade Badge */}
              <div
                aria-label={`Build grade ${rating.grade}`}
                className={`font-display flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 shadow-lg ${
                  gradeColors[rating.grade]
                }`}
              >
                <span className="text-3xl font-bold leading-none">{rating.grade}</span>
                <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest opacity-80">
                  Grade
                </span>
              </div>
            </div>

            {/* Derived Vitals Strip */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              <div className="rounded-xl border border-[#232c3f] bg-[#0e121b] p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">HP</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-rose-300">
                  {rating.vitals.hp}
                </div>
              </div>
              <div className="rounded-xl border border-[#232c3f] bg-[#0e121b] p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">FP</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-sky-300">
                  {rating.vitals.fp}
                </div>
              </div>
              <div className="rounded-xl border border-[#232c3f] bg-[#0e121b] p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Stamina</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-emerald-300">
                  {rating.vitals.stamina}
                </div>
              </div>
              <div className="rounded-xl border border-[#232c3f] bg-[#0e121b] p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Eq. Load</div>
                <div className="font-mono-num mt-0.5 text-xs font-bold text-[#f3d780]">
                  {rating.vitals.equipLoad}
                </div>
              </div>
            </div>

            {/* Three Sub-Scores */}
            <div className="mt-5 space-y-3">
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
                      <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                        <SubIcon size={13} className="text-[#e5c158]" />
                        <span>{sub.label}</span>
                      </div>
                      <span className="font-mono-num font-bold text-slate-100">{sub.score}/100</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#1b2232]">
                      <div
                        style={{ width: `${sub.score}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${barTone}`}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500">{sub.hint}</div>
                  </div>
                );
              })}
            </div>

            {/* Apply Suggested Fix Action Bar */}
            <div className="mt-5 space-y-2.5 border-t border-[#232c3f] pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={suggestedFix.changes.length === 0}
                  onClick={handleApplyFix}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#d4af37]/60 bg-gradient-to-r from-[#d4af37]/25 to-[#b59125]/20 px-4 py-2.5 text-xs font-semibold text-[#f9e5a2] shadow-md transition hover:from-[#d4af37]/35 hover:to-[#b59125]/30 disabled:cursor-not-allowed disabled:opacity-45"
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
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#2c364d] bg-[#161c2a] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-400"
                  >
                    <Undo2 size={13} />
                    Undo
                  </button>
                )}
              </div>

              {suggestedFix.changes.length > 0 && (
                <p className="text-[11px] leading-relaxed text-slate-400">
                  <strong className="text-slate-300">Preview:</strong> {suggestedFix.summary}
                </p>
              )}

              {lastFixSummary && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/25 px-3 py-2 text-xs text-emerald-200">
                  {lastFixSummary}
                </div>
              )}
            </div>
          </div>

          {/* Actionable Improvement Suggestions Card */}
          <div className="rounded-2xl border border-[#262f42] bg-[#121620] p-5 shadow-lg shadow-black/30">
            <h3 className="font-display mb-3 text-base font-semibold text-[#f1da93]">
              Actionable Suggestions
            </h3>
            <div className="space-y-2.5">
              {rating.suggestions.map((item) => {
                const Icon =
                  item.severity === 'critical'
                    ? AlertCircle
                    : item.severity === 'warning'
                      ? AlertTriangle
                      : Info;
                const styles =
                  item.severity === 'critical'
                    ? 'border-rose-500/35 bg-rose-950/25 text-rose-200'
                    : item.severity === 'warning'
                      ? 'border-amber-500/30 bg-amber-950/20 text-amber-200'
                      : 'border-[#253047] bg-[#0e121b] text-slate-200';
                const iconColor =
                  item.severity === 'critical'
                    ? 'text-rose-400'
                    : item.severity === 'warning'
                      ? 'text-amber-400'
                      : 'text-[#e5c158]';

                return (
                  <div key={item.id} className={`rounded-xl border p-3.5 ${styles}`}>
                    <div className="flex items-start gap-2.5">
                      <Icon size={15} className={`mt-0.5 shrink-0 ${iconColor}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold">{item.title}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide opacity-80">
                            {item.category}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed opacity-85">{item.detail}</p>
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
