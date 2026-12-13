import type { ApiClass, ApiWeapon, BuildStats, DamageStatKey, StatKey } from '../types/eldenRing';
import {
  calculateRuneLevel,
  checkWeaponRequirements,
  DAMAGE_STAT_KEYS,
  estimateEquipLoad,
  estimateFp,
  estimateHp,
  estimateStamina,
  parseWeaponRequirements,
  parseWeaponScaling,
  SOFT_CAPS,
  STAT_KEYS,
  STAT_LABELS,
  type WeaponRequirementResult,
} from './eldenRingMechanics';

export type BuildGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface BuildSuggestion {
  id: string;
  severity: 'critical' | 'warning' | 'tip';
  category: 'Survivability' | 'Weapon Synergy' | 'Stat Efficiency';
  title: string;
  detail: string;
}

export interface BuildRatingResult {
  runeLevel: number;
  overallScore: number;
  grade: BuildGrade;
  subScores: {
    survivability: number;
    weaponSynergy: number;
    statEfficiency: number;
  };
  vitals: {
    hp: number;
    fp: number;
    stamina: number;
    equipLoad: number;
  };
  weaponCheck: WeaponRequirementResult;
  suggestions: BuildSuggestion[];
}

export interface SuggestedFixResult {
  fixedStats: BuildStats;
  newRuneLevel: number;
  changes: Array<{ stat: StatKey; from: number; to: number; delta: number }>;
  summary: string;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function scoreToGrade(score: number): BuildGrade {
  if (score >= 92) return 'S';
  if (score >= 82) return 'A';
  if (score >= 70) return 'B';
  if (score >= 58) return 'C';
  if (score >= 44) return 'D';
  return 'F';
}

export function getTargetVigorForLevel(runeLevel: number): number {
  if (runeLevel >= 120) return 55;
  if (runeLevel >= 95) return 45;
  if (runeLevel >= 65) return 40;
  if (runeLevel >= 35) return 30;
  return 22;
}

export function rateBuild(params: {
  stats: BuildStats;
  startingClass: ApiClass;
  weapon: ApiWeapon | null;
  twoHanded: boolean;
}): BuildRatingResult {
  const { stats, startingClass, weapon, twoHanded } = params;
  const runeLevel = calculateRuneLevel(stats);
  const weaponCheck = checkWeaponRequirements(stats, weapon, twoHanded);
  const weaponScaling = parseWeaponScaling(weapon);
  const suggestions: BuildSuggestion[] = [];

  // 1. SURVIVABILITY SCORE (0–100)
  const targetVig = getTargetVigorForLevel(runeLevel);
  let survivability = 100;

  if (stats.vigor < targetVig) {
    const gap = targetVig - stats.vigor;
    survivability -= Math.min(68, gap * 2.5);
    suggestions.push({
      id: 'vig-low',
      severity: gap >= 15 ? 'critical' : 'warning',
      category: 'Survivability',
      title: `Increase Vigor from ${stats.vigor} to ${Math.min(60, targetVig)} (+${Math.min(60, targetVig) - stats.vigor})`,
      detail: `At Rune Level ${runeLevel}, ${stats.vigor} Vigor (${estimateHp(stats.vigor)} HP) leaves you vulnerable to one-shots. Aim for ${Math.min(60, targetVig)} Vigor (${estimateHp(Math.min(60, targetVig))} HP).`,
    });
  }

  // Endurance adequacy for weapon weight & RL
  const recommendedEnd = Math.min(
    35,
    Math.max(15, Math.round(14 + (weapon?.weight ?? 6) * 0.9 + (runeLevel >= 100 ? 6 : 0)))
  );
  if (runeLevel >= 50 && stats.endurance < recommendedEnd - 4) {
    const endGap = recommendedEnd - stats.endurance;
    survivability -= Math.min(22, endGap * 1.6);
    suggestions.push({
      id: 'end-low',
      severity: 'tip',
      category: 'Survivability',
      title: `Raise Endurance to ~${recommendedEnd} (+${endGap})`,
      detail: `More Endurance improves stamina recovery and keeps Medium Equip Load comfortably with ${weapon ? `${weapon.name} (${weapon.weight} wt)` : 'full armor'}.`,
    });
  }

  survivability = clampScore(survivability);

  // 2. WEAPON SYNERGY SCORE (0–100)
  let weaponSynergy = 92;

  if (weapon) {
    if (!weaponCheck.allMet) {
      weaponSynergy -= Math.min(65, 28 + weaponCheck.totalDeficit * 3.5);
      for (const item of weaponCheck.items.filter((i) => !i.met)) {
        suggestions.push({
          id: `req-${item.stat}`,
          severity: 'critical',
          category: 'Weapon Synergy',
          title: `Meet ${weapon.name} ${STAT_LABELS[item.stat].name} requirement (+${item.deficit} ${STAT_LABELS[item.stat].short})`,
          detail: `Requires ${item.required} ${STAT_LABELS[item.stat].short}${item.twoHandedBoosted ? ' (effective with 2H bonus)' : ''}; currently ${item.effectiveValue}. Wielding without requirements incurs a massive damage & bounce penalty.`,
        });
      }
    }

    if (weaponScaling.length > 0) {
      const topScaling = weaponScaling[0];
      const topVal = stats[topScaling.stat];
      const desiredPrimary = runeLevel >= 120 ? 55 : runeLevel >= 80 ? 40 : 25;

      if (topVal < desiredPrimary && runeLevel >= 40) {
        const shortfall = desiredPrimary - topVal;
        weaponSynergy -= Math.min(30, shortfall * 1.1);
        suggestions.push({
          id: 'primary-scaling-low',
          severity: 'warning',
          category: 'Weapon Synergy',
          title: `Invest more into ${STAT_LABELS[topScaling.stat].name} (${topScaling.grade} scaling)`,
          detail: `${weapon.name}'s strongest native scaling is ${STAT_LABELS[topScaling.stat].name} (${topScaling.grade}). Reaching ${desiredPrimary}+ significantly boosts attack rating.`,
        });
      } else if (topVal >= 50 && weaponCheck.allMet) {
        weaponSynergy += 8;
      }

      // Check if player dumped high stats into an unrelated damage stat
      const scalingStatSet = new Set(weaponScaling.map((s) => s.stat));
      const weaponReqs = parseWeaponRequirements(weapon);
      const offScalingInvested = DAMAGE_STAT_KEYS.filter((k) => !scalingStatSet.has(k)).reduce(
        (sum, k) => {
          const floor = Math.max(startingClass.stats[k], weaponReqs[k] ?? 0);
          return sum + Math.max(0, stats[k] - floor);
        },
        0
      );

      if (offScalingInvested >= 15) {
        weaponSynergy -= Math.min(28, offScalingInvested * 0.85);
        suggestions.push({
          id: 'off-scaling-spread',
          severity: 'warning',
          category: 'Weapon Synergy',
          title: `Trim ${offScalingInvested} off-scaling offensive points`,
          detail: `You have ${offScalingInvested} points in offensive stats that do not scale ${weapon.name} (unless using a custom Affinity infusion). Reallocate them to ${STAT_LABELS[topScaling.stat].name} or Vigor.`,
        });
      }
    }
  } else {
    weaponSynergy = 75;
    suggestions.push({
      id: 'no-weapon',
      severity: 'tip',
      category: 'Weapon Synergy',
      title: 'Select a weapon to audit scaling & requirements',
      detail: 'Pick an armament from the Fan API list to verify attribute requirements and scaling synergy.',
    });
  }

  weaponSynergy = clampScore(weaponSynergy);

  // 3. STAT EFFICIENCY SCORE (0–100)
  let statEfficiency = 100;
  let totalOvercapPoints = 0;

  for (const stat of STAT_KEYS) {
    const cap = SOFT_CAPS[stat].hardPracticalCap;
    if (stats[stat] > cap) {
      const wasted = stats[stat] - cap;
      totalOvercapPoints += wasted;
      const penaltyMultiplier = stat === 'vigor' ? 2.4 : stat === 'mind' || stat === 'endurance' ? 1.8 : 1.5;
      statEfficiency -= Math.min(35, wasted * penaltyMultiplier);
      suggestions.push({
        id: `overcap-${stat}`,
        severity: wasted >= 10 || stat === 'vigor' ? 'warning' : 'tip',
        category: 'Stat Efficiency',
        title: `Trim ${wasted} points past ${STAT_LABELS[stat].name} soft cap (${cap})`,
        detail: `${STAT_LABELS[stat].name} is at ${stats[stat]}, which is ${wasted} points past its ${cap} diminishing-returns cap. Reinvesting these points yields far greater value.`,
      });
    }
  }

  // Detect overly thin spread across 4+ damage stats simultaneously
  const investedDamageStats = DAMAGE_STAT_KEYS.filter(
    (k) => stats[k] - startingClass.stats[k] >= 10
  );
  if (investedDamageStats.length >= 3 && runeLevel <= 165) {
    statEfficiency -= (investedDamageStats.length - 2) * 12;
    suggestions.push({
      id: 'spread-thin',
      severity: 'warning',
      category: 'Stat Efficiency',
      title: `Focus fewer damage stats (${investedDamageStats.length} currently invested)`,
      detail: `Spreading points across ${investedDamageStats.map((s) => STAT_LABELS[s].short).join(', ')} dilutes scaling at RL ${runeLevel}. Focus on 1–2 core offensive attributes.`,
    });
  }

  // Mind check for pure melee vs caster
  const usesCastingStat = stats.intelligence >= 25 || stats.faith >= 25;
  if (!usesCastingStat && stats.mind > 35 && runeLevel <= 150) {
    const excessMind = stats.mind - 28;
    statEfficiency -= Math.min(18, excessMind * 1.1);
    suggestions.push({
      id: 'mind-heavy-melee',
      severity: 'tip',
      category: 'Stat Efficiency',
      title: `Mind (${stats.mind}) is high for a primarily melee setup`,
      detail: 'Most melee builds thrive at 18–26 Mind for Ashes of War; excess Mind can boost Vigor or weapon damage.',
    });
  }

  // Special two-handed STR efficiency hint
  if (twoHanded && stats.strength > 54 && stats.strength <= 80) {
    const effective = Math.floor(stats.strength * 1.5);
    suggestions.push({
      id: 'two-hand-str',
      severity: 'tip',
      category: 'Stat Efficiency',
      title: `Two-handing at ${stats.strength} STR reaches ${effective} effective STR`,
      detail: '54 Strength two-handed already hits the 80 STR soft cap (81 effective). Consider stopping around 54–66 STR if you exclusively two-hand.',
    });
  }

  if (totalOvercapPoints === 0 && suggestions.length === 0) {
    suggestions.push({
      id: 'optimal-build',
      severity: 'tip',
      category: 'Stat Efficiency',
      title: 'Clean, well-optimized stat distribution',
      detail: 'Your Vigor, weapon requirements, and soft-cap breakpoints are well balanced for this Rune Level.',
    });
  }

  statEfficiency = clampScore(statEfficiency);

  const overallScore = clampScore(
    survivability * 0.4 + weaponSynergy * 0.35 + statEfficiency * 0.25
  );

  // Order suggestions: critical -> warning -> tip
  const sevWeight = { critical: 0, warning: 1, tip: 2 };
  suggestions.sort((a, b) => sevWeight[a.severity] - sevWeight[b.severity]);

  return {
    runeLevel,
    overallScore,
    grade: scoreToGrade(overallScore),
    subScores: {
      survivability,
      weaponSynergy,
      statEfficiency,
    },
    vitals: {
      hp: estimateHp(stats.vigor),
      fp: estimateFp(stats.mind),
      stamina: estimateStamina(stats.endurance),
      equipLoad: estimateEquipLoad(stats.endurance),
    },
    weaponCheck,
    suggestions,
  };
}

/**
 * Deterministic build optimizer for "Apply Suggested Fix".
 * Respects class minimum floors and 99 hard caps, meets weapon requirements,
 * trims diminishing-return bloat, hits Vigor targets, and funnels surplus into best weapon scaling.
 */
export function computeSuggestedFix(params: {
  stats: BuildStats;
  startingClass: ApiClass;
  weapon: ApiWeapon | null;
  twoHanded: boolean;
}): SuggestedFixResult {
  const { stats, startingClass, weapon, twoHanded } = params;
  const originalRL = calculateRuneLevel(stats);
  const weaponReqs = parseWeaponRequirements(weapon);
  const weaponScaling = parseWeaponScaling(weapon);

  // Compute strict minimum floor for every stat (class base + weapon requirement)
  const floors: BuildStats = { ...startingClass.stats };
  for (const stat of DAMAGE_STAT_KEYS) {
    const req = weaponReqs[stat] ?? 0;
    if (req > 0) {
      const needed = stat === 'strength' && twoHanded ? Math.ceil(req / 1.5) : req;
      floors[stat] = Math.max(floors[stat], Math.min(99, needed));
    }
  }

  // Start from current stats clamped to at least floors
  const fixed: BuildStats = { ...stats };
  for (const stat of STAT_KEYS) {
    fixed[stat] = Math.max(floors[stat], Math.min(99, fixed[stat]));
  }

  // Reclaim wasted points above practical hard caps
  let pool = 0;
  for (const stat of STAT_KEYS) {
    const cap = SOFT_CAPS[stat].hardPracticalCap;
    if (fixed[stat] > cap) {
      const reclaimed = fixed[stat] - Math.max(floors[stat], cap);
      fixed[stat] -= reclaimed;
      pool += reclaimed;
    }
  }

  // Determine primary & secondary scaling stats
  const primaryStat: DamageStatKey =
    weaponScaling[0]?.stat ??
    DAMAGE_STAT_KEYS.reduce((best, k) => (fixed[k] > fixed[best] ? k : best), 'dexterity');
  const secondaryStat: DamageStatKey | null = weaponScaling[1]?.stat ?? null;

  // Reclaim points from non-scaling offensive stats down to their floor
  const allowedOffensive = new Set<DamageStatKey>([primaryStat]);
  if (secondaryStat) allowedOffensive.add(secondaryStat);

  for (const stat of DAMAGE_STAT_KEYS) {
    if (!allowedOffensive.has(stat) && fixed[stat] > floors[stat]) {
      pool += fixed[stat] - floors[stat];
      fixed[stat] = floors[stat];
    }
  }

  // Check if we spent extra points to meet weapon requirements; balance against originalRL
  const currentTotal = STAT_KEYS.reduce((s, k) => s + fixed[k], 0);
  const targetTotal = originalRL + 79;
  const totalBudgetToSpend = Math.max(0, targetTotal - currentTotal);
  pool = totalBudgetToSpend;

  // If raising requirements pushed us over originalRL, trim non-essential stats above floor to preserve RL if possible
  if (currentTotal > targetTotal) {
    let excess = currentTotal - targetTotal;
    const trimOrder: StatKey[] = [
      ...DAMAGE_STAT_KEYS.filter((k) => k !== primaryStat),
      'mind',
      'endurance',
      primaryStat,
      'vigor',
    ];
    for (const stat of trimOrder) {
      if (excess <= 0) break;
      const available = Math.max(0, fixed[stat] - floors[stat]);
      const cut = Math.min(excess, available);
      fixed[stat] -= cut;
      excess -= cut;
    }
  }

  const spendUpTo = (stat: StatKey, target: number) => {
    if (pool <= 0) return;
    const capped = Math.min(99, Math.max(floors[stat], Math.round(target)));
    if (fixed[stat] >= capped) return;
    const add = Math.min(pool, capped - fixed[stat]);
    fixed[stat] += add;
    pool -= add;
  };

  // Also borrow from excessive primary/mind if Vigor is dangerously low at RL >= 60
  const desiredVigor = Math.min(60, getTargetVigorForLevel(originalRL));
  if (fixed.vigor < desiredVigor && pool < desiredVigor - fixed.vigor) {
    let neededForVig = desiredVigor - fixed.vigor - pool;
    const donors: StatKey[] = ['mind', secondaryStat ?? 'endurance', primaryStat, 'endurance'];
    for (const donor of donors) {
      if (neededForVig <= 0) break;
      const keepFloor =
        donor === primaryStat
          ? Math.max(floors[donor], originalRL >= 100 ? 45 : 30)
          : donor === 'endurance'
            ? Math.max(floors[donor], 20)
            : donor === 'mind'
              ? Math.max(floors[donor], primaryStat === 'intelligence' || primaryStat === 'faith' ? 24 : 15)
              : floors[donor];
      const available = Math.max(0, fixed[donor] - keepFloor);
      const take = Math.min(neededForVig, available);
      fixed[donor] -= take;
      pool += take;
      neededForVig -= take;
    }
  }

  // Spend pool cleanly in priority order
  const desiredEnd = Math.min(35, Math.max(18, Math.round(14 + (weapon?.weight ?? 6) * 0.9 + (originalRL >= 100 ? 6 : 0))));
  const desiredMind = primaryStat === 'intelligence' || primaryStat === 'faith' ? 32 : 20;
  const primaryTargetCap = twoHanded && primaryStat === 'strength' ? 54 : 80;

  spendUpTo('vigor', desiredVigor);
  spendUpTo('endurance', desiredEnd);
  spendUpTo(primaryStat, Math.min(primaryTargetCap, SOFT_CAPS[primaryStat].majorCap));
  spendUpTo('vigor', Math.min(60, desiredVigor + 5));
  spendUpTo('mind', desiredMind);
  spendUpTo(primaryStat, primaryTargetCap);
  if (secondaryStat) {
    spendUpTo(secondaryStat, SOFT_CAPS[secondaryStat].majorCap);
  }
  spendUpTo('endurance', 45);
  spendUpTo('vigor', 60);
  spendUpTo('mind', 38);
  spendUpTo(primaryStat, 80);
  if (secondaryStat) spendUpTo(secondaryStat, 80);

  // Final safety overflow for ultra-high Rune Levels
  for (const stat of [primaryStat, 'endurance', 'mind', 'vigor', ...STAT_KEYS] as StatKey[]) {
    if (pool <= 0) break;
    spendUpTo(stat, 99);
  }

  const changes = STAT_KEYS.map((stat) => ({
    stat,
    from: stats[stat],
    to: fixed[stat],
    delta: fixed[stat] - stats[stat],
  })).filter((c) => c.delta !== 0);

  const newRuneLevel = calculateRuneLevel(fixed);
  const summary =
    changes.length === 0
      ? 'Your build already satisfies optimal thresholds—no stat changes needed.'
      : `Adjusted ${changes.length} stat${changes.length === 1 ? '' : 's'} (${changes
          .map((c) => `${STAT_LABELS[c.stat].short} ${c.delta > 0 ? '+' : ''}${c.delta}`)
          .join(', ')}) at RL ${newRuneLevel}.`;

  return {
    fixedStats: fixed,
    newRuneLevel,
    changes,
    summary,
  };
}
