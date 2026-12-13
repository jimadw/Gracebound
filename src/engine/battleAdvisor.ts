import type {
  ApiBoss,
  ApiClass,
  ApiWeapon,
  BossMatchupMeta,
  BuildStats,
  DamageStatKey,
  PlaystyleMeta,
} from '../types/eldenRing';
import {
  calculateRuneLevel,
  DAMAGE_STAT_KEYS,
  estimateEquipLoad,
  estimateFp,
  estimateHp,
  estimateStamina,
  parseWeaponRequirements,
  parseWeaponScaling,
  SOFT_CAPS,
  STAT_KEYS,
} from './eldenRingMechanics';
import { FALLBACK_CLASSES } from '../services/eldenRingApi';

const FALLBACK_PLAYSTYLE: PlaystyleMeta = {
  id: 'aggressive',
  name: 'Aggressive / Pressure',
  shortName: 'Aggressive',
  tagline: 'Stay in melee range, chain stance breaks, and punish every recovery frame.',
  description: 'Prioritizes sustained damage output, high Vigor for trading hits, and deep Stamina reserves.',
  weights: { vigor: 0.3, mind: 0.08, endurance: 0.22, primary: 0.34, secondary: 0.06 },
  minTargets: { vigor: 40, mind: 14, endurance: 25 },
  preferredArchetypes: ['Katana', 'Greatsword'],
  recommendedTalismans: ['Green Turtle Talisman', 'Shard of Alexander'],
  combatLoop: [],
  tacticalTips: [],
};

export function getPlaystyles(): PlaystyleMeta[] {
  const list = typeof window !== 'undefined' ? window.APP_DATA?.playstyles : undefined;
  return list && list.length > 0 ? list : [FALLBACK_PLAYSTYLE];
}

export function getBossMatchupsMeta(): BossMatchupMeta[] {
  const list = typeof window !== 'undefined' ? window.APP_DATA?.bossMatchups : undefined;
  return list && list.length > 0 ? list : [];
}

export function getPlaystyleById(id: string): PlaystyleMeta {
  const list = getPlaystyles();
  return list.find((p) => p.id === id) ?? list[0];
}

export function pickOptimalClassForMainStat(
  mainStat: DamageStatKey,
  availableClasses: ApiClass[] = FALLBACK_CLASSES
): ApiClass {
  const preferredOrder: Record<DamageStatKey, string[]> = {
    strength: ['Hero', 'Vagabond'],
    dexterity: ['Samurai', 'Warrior', 'Vagabond'],
    intelligence: ['Astrologer', 'Prisoner'],
    faith: ['Prophet', 'Confessor'],
    arcane: ['Bandit', 'Hero'],
  };

  for (const name of preferredOrder[mainStat]) {
    const match = availableClasses.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (match) return match;
  }
  return availableClasses[0] ?? FALLBACK_CLASSES[0];
}

export interface AllocationInput {
  playstyleId: string;
  mainStat: DamageStatKey;
  weapon: ApiWeapon | null;
  targetLevel: number;
  availableClasses?: ApiClass[];
}

export interface AllocationResult {
  recommendedClass: ApiClass;
  stats: BuildStats;
  actualLevel: number;
  targetLevel: number;
  secondaryStat: DamageStatKey | null;
  vitals: {
    hp: number;
    fp: number;
    stamina: number;
    equipLoad: number;
  };
  notes: string[];
}

export function computeOptimalAllocation(input: AllocationInput): AllocationResult {
  const playstyle = getPlaystyleById(input.playstyleId);
  const clampedTarget = Math.max(40, Math.min(250, Math.round(input.targetLevel)));
  const recommendedClass = pickOptimalClassForMainStat(
    input.mainStat,
    input.availableClasses ?? FALLBACK_CLASSES
  );

  const stats: BuildStats = { ...recommendedClass.stats };
  const weaponReqs = parseWeaponRequirements(input.weapon);
  const weaponScaling = parseWeaponScaling(input.weapon);

  // Pick a meaningful secondary damage stat from weapon scaling if one exists
  const secondaryFromWeapon = weaponScaling.find((s) => s.stat !== input.mainStat)?.stat ?? null;
  const secondaryStat: DamageStatKey | null =
    secondaryFromWeapon ??
    (input.playstyleId === 'status-bleed' && input.mainStat !== 'arcane'
      ? 'arcane'
      : input.playstyleId === 'status-bleed' && input.mainStat === 'arcane'
        ? 'dexterity'
        : null);

  // 1. Satisfy minimum weapon requirements first
  for (const stat of DAMAGE_STAT_KEYS) {
    const req = weaponReqs[stat] ?? 0;
    if (req > stats[stat]) {
      stats[stat] = Math.min(99, req);
    }
  }

  let currentRL = calculateRuneLevel(stats);
  let remaining = Math.max(0, clampedTarget - currentRL);

  // Helper to raise a stat toward a desired cap using remaining budget
  const investUpTo = (stat: keyof BuildStats, desired: number) => {
    if (remaining <= 0) return;
    const cap = Math.min(99, Math.round(desired));
    if (stats[stat] >= cap) return;
    const delta = Math.min(remaining, cap - stats[stat]);
    stats[stat] += delta;
    remaining -= delta;
  };

  // 2. Establish realistic Elden Ring baseline survivability before heavy damage scaling
  const vigorFloor =
    clampedTarget >= 140
      ? Math.min(60, Math.max(50, playstyle.minTargets.vigor + 10))
      : clampedTarget >= 105
        ? Math.min(55, Math.max(45, playstyle.minTargets.vigor + 5))
        : Math.min(40, playstyle.minTargets.vigor);

  const enduranceFloor =
    clampedTarget >= 120
      ? playstyle.minTargets.endurance + (input.weapon && input.weapon.weight >= 12 ? 6 : 0)
      : Math.max(16, playstyle.minTargets.endurance - 4);

  const mindFloor =
    clampedTarget >= 120
      ? playstyle.minTargets.mind
      : Math.max(12, Math.round(playstyle.minTargets.mind * 0.75));

  // Step A: Bring Vigor to 30 first so early levels never starve HP
  investUpTo('vigor', Math.min(35, vigorFloor));
  // Step B: Bring Main Stat to first strong tier (35–40)
  investUpTo(input.mainStat, clampedTarget >= 100 ? 42 : 32);
  // Step C: Bring Vigor, Endurance, Mind to target floors
  investUpTo('vigor', vigorFloor);
  investUpTo('endurance', enduranceFloor);
  investUpTo('mind', mindFloor);

  // 3. Weighted distribution respecting Elden Ring soft caps
  const primaryCap =
    input.mainStat === 'arcane' && input.playstyleId === 'status-bleed' ? 60 : 80;
  const softCeilings: BuildStats = {
    vigor: 60,
    mind: playstyle.id === 'spellblade' ? 38 : 26,
    endurance: playstyle.id === 'guard-counter' ? 45 : 34,
    strength: input.mainStat === 'strength' ? primaryCap : secondaryStat === 'strength' ? 45 : stats.strength,
    dexterity: input.mainStat === 'dexterity' ? primaryCap : secondaryStat === 'dexterity' ? 45 : stats.dexterity,
    intelligence:
      input.mainStat === 'intelligence' ? primaryCap : secondaryStat === 'intelligence' ? 45 : stats.intelligence,
    faith: input.mainStat === 'faith' ? primaryCap : secondaryStat === 'faith' ? 45 : stats.faith,
    arcane: input.mainStat === 'arcane' ? primaryCap : secondaryStat === 'arcane' ? 45 : stats.arcane,
  };

  // Raise main stat to first major soft cap (55 or 50/60) before secondary splits
  investUpTo(input.mainStat, Math.min(softCeilings[input.mainStat], SOFT_CAPS[input.mainStat].majorCap));

  // Distribute remaining budget smoothly across weighted priorities up to soft ceilings
  const priorityOrder: Array<{ key: keyof BuildStats; weight: number }> = [
    { key: input.mainStat, weight: playstyle.weights.primary },
    { key: 'vigor', weight: playstyle.weights.vigor },
    { key: 'endurance', weight: playstyle.weights.endurance },
    { key: 'mind', weight: playstyle.weights.mind },
  ];
  if (secondaryStat) {
    priorityOrder.push({ key: secondaryStat, weight: playstyle.weights.secondary + 0.08 });
  }

  let safetyLoops = 0;
  while (remaining > 0 && safetyLoops < 400) {
    safetyLoops++;
    let investedThisPass = false;
    for (const item of priorityOrder) {
      if (remaining <= 0) break;
      const ceiling = softCeilings[item.key];
      if (stats[item.key] < ceiling) {
        const chunk = Math.max(1, Math.min(remaining, Math.round(item.weight * 8), ceiling - stats[item.key]));
        stats[item.key] += chunk;
        remaining -= chunk;
        investedThisPass = true;
      }
    }
    if (!investedThisPass) break;
  }

  // 4. High-RL overflow (e.g. RL 180–250): invest up to hard practical caps without wasting VIG > 60 prematurely
  if (remaining > 0) {
    investUpTo(input.mainStat, 80);
    if (secondaryStat) investUpTo(secondaryStat, 60);
    investUpTo('endurance', 50);
    investUpTo('mind', 38);
    investUpTo('vigor', 60);
    // Any remaining extreme-RL points go into secondary/endurance/primary up to 99
    const overflowOrder: Array<keyof BuildStats> = [
      secondaryStat ?? 'endurance',
      'endurance',
      'mind',
      input.mainStat,
      'vigor',
      ...STAT_KEYS,
    ];
    for (const stat of overflowOrder) {
      if (remaining <= 0) break;
      investUpTo(stat, 99);
    }
  }

  const actualLevel = calculateRuneLevel(stats);
  const notes: string[] = [];

  if (actualLevel > clampedTarget) {
    notes.push(
      `${input.weapon?.name ?? 'Selected weapon'} requirements push minimum Rune Level to ${actualLevel}.`
    );
  }
  if (stats.vigor >= 60) {
    notes.push('Vigor hits the 60 soft cap (1,900 HP) for endgame survivability.');
  } else if (stats.vigor >= 40) {
    notes.push('Vigor reaches the 40 major soft cap (1,450 HP) for reliable mid-to-late-game trading.');
  }
  if (stats[input.mainStat] >= SOFT_CAPS[input.mainStat].majorCap) {
    notes.push(
      `${input.mainStat.charAt(0).toUpperCase() + input.mainStat.slice(1)} hits its ${SOFT_CAPS[input.mainStat].majorCap}+ scaling milestone.`
    );
  }
  if (input.weapon && weaponScaling.length > 0 && !weaponScaling.some((s) => s.stat === input.mainStat)) {
    notes.push(
      `Note: ${input.weapon.name} scales natively with ${weaponScaling.map((s) => `${s.stat.toUpperCase()} (${s.grade})`).join(', ')}. Consider an Affinity infusion matching ${input.mainStat.toUpperCase()}.`
    );
  }

  return {
    recommendedClass,
    stats,
    actualLevel,
    targetLevel: clampedTarget,
    secondaryStat,
    vitals: {
      hp: estimateHp(stats.vigor),
      fp: estimateFp(stats.mind),
      stamina: estimateStamina(stats.endurance),
      equipLoad: estimateEquipLoad(stats.endurance),
    },
    notes,
  };
}

export type MatchupTier = 'good' | 'neutral' | 'bad';

export interface EvaluatedBossMatchup {
  id: string;
  name: string;
  region: string;
  location: string;
  healthPoints: string;
  image: string | null;
  drops: string[];
  tier: MatchupTier;
  score: number;
  weaknesses: string[];
  resistances: string[];
  reason: string;
  tacticalNote: string;
  apiBoss: ApiBoss | null;
}

function getWeaponDamageProfile(weapon: ApiWeapon | null, mainStat: DamageStatKey, playstyleId: string) {
  const tags = new Set<string>();
  const nameLower = weapon?.name.toLowerCase() ?? '';
  const catLower = weapon?.category.toLowerCase() ?? '';
  const descLower = weapon?.description.toLowerCase() ?? '';

  if (weapon) {
    for (const atk of weapon.attack) {
      if (atk.amount <= 0) continue;
      const n = atk.name.toLowerCase();
      if (n.startsWith('phy')) tags.add('Physical');
      if (n.startsWith('mag')) tags.add('Magic');
      if (n.startsWith('fire')) tags.add('Fire');
      if (n.startsWith('lig')) tags.add('Lightning');
      if (n.startsWith('hol')) tags.add('Holy');
    }
  } else {
    tags.add('Physical');
  }

  if (catLower.includes('katana') || catLower.includes('curved') || catLower.includes('claw')) {
    tags.add('Slash');
    tags.add('Bleed');
  }
  if (catLower.includes('spear') || catLower.includes('thrust') || catLower.includes('halberd') || catLower.includes('rapier')) {
    tags.add('Pierce');
  }
  if (catLower.includes('hammer') || catLower.includes('flail') || catLower.includes('fist') || catLower.includes('colossal')) {
    tags.add('Strike');
    tags.add('Poise');
  }
  if (catLower.includes('greatsword') || catLower.includes('greataxe')) {
    tags.add('Poise');
  }
  if (nameLower.includes('blood') || nameLower.includes('uchigatana') || nameLower.includes('nagakiba') || nameLower.includes('reduvia') || descLower.includes('blood loss')) {
    tags.add('Bleed');
  }
  if (nameLower.includes('moon') || nameLower.includes('frost') || nameLower.includes('cold') || descLower.includes('frostbite')) {
    tags.add('Frost');
  }
  if (nameLower.includes('blasphemous') || nameLower.includes('magma') || nameLower.includes('flame')) {
    tags.add('Fire');
  }

  // Main stat affinity influence
  if (mainStat === 'intelligence') {
    tags.add('Magic');
    tags.add('Frost');
  } else if (mainStat === 'faith') {
    tags.add('Fire');
    tags.add('Holy');
  } else if (mainStat === 'arcane') {
    tags.add('Bleed');
  } else if (mainStat === 'strength') {
    tags.add('Physical');
    tags.add('Poise');
  } else if (mainStat === 'dexterity') {
    tags.add('Physical');
    tags.add('Slash');
  }

  if (playstyleId === 'status-bleed') {
    tags.add('Bleed');
  }

  return tags;
}

function matchApiBoss(meta: BossMatchupMeta, apiBosses: ApiBoss[]): ApiBoss | null {
  const candidates = [meta.name, ...meta.aliases].map((s) => s.toLowerCase());
  // Exact match first
  for (const c of candidates) {
    const exact = apiBosses.find((b) => b.name.toLowerCase() === c);
    if (exact) return exact;
  }
  // Substring match
  for (const c of candidates) {
    const partial = apiBosses.find((b) => b.name.toLowerCase().includes(c));
    if (partial) return partial;
  }
  return null;
}

export function evaluateBossMatchups(params: {
  apiBosses: ApiBoss[];
  playstyleId: string;
  mainStat: DamageStatKey;
  weapon: ApiWeapon | null;
}): Record<MatchupTier, EvaluatedBossMatchup[]> {
  const damageTags = getWeaponDamageProfile(params.weapon, params.mainStat, params.playstyleId);
  const playstyle = getPlaystyleById(params.playstyleId);

  const evaluated: EvaluatedBossMatchup[] = getBossMatchupsMeta().map((meta) => {
    const apiBoss = matchApiBoss(meta, params.apiBosses);
    let score = 0;
    const positiveReasons: string[] = [];
    const negativeReasons: string[] = [];

    if (meta.favorsPlaystyles.includes(params.playstyleId)) {
      score += 2;
      positiveReasons.push(`Favors ${playstyle.shortName} rhythm`);
    }
    if (meta.punishesPlaystyles.includes(params.playstyleId)) {
      score -= 2.5;
      negativeReasons.push(`Punishes ${playstyle.shortName} approach`);
    }

    const hitWeaknesses = meta.weaknesses.filter((w) => damageTags.has(w));
    if (hitWeaknesses.length > 0) {
      score += Math.min(2.5, hitWeaknesses.length * 1.15);
      positiveReasons.push(`Exploits ${hitWeaknesses.slice(0, 2).join(' & ')} weakness`);
    }

    const hitResistances = meta.resistances.filter((r) => damageTags.has(r));
    if (hitResistances.length > 0) {
      // Extra penalty when primary stat matches boss resistance (e.g. INT vs Rennala, FAI/Holy vs Radagon)
      const severeElementMismatch =
        (params.mainStat === 'intelligence' && meta.resistances.includes('Magic')) ||
        (params.mainStat === 'faith' && meta.resistances.includes('Holy') && meta.resistances.includes('Fire')) ||
        (params.playstyleId === 'status-bleed' && meta.resistances.includes('Bleed'));

      score -= severeElementMismatch ? 3 : hitResistances.length * 1.25;
      negativeReasons.push(`Resists ${hitResistances.slice(0, 2).join(' & ')}`);
    }

    let tier: MatchupTier = 'neutral';
    if (score >= 1.5) tier = 'good';
    else if (score <= -1.2) tier = 'bad';

    const reason =
      tier === 'good'
        ? positiveReasons.join(' • ') || 'Strong toolkit alignment.'
        : tier === 'bad'
          ? negativeReasons.join(' • ') || 'Unfavorable resistance or tempo profile.'
          : [positiveReasons[0], negativeReasons[0]].filter(Boolean).join(' • ') ||
            'Balanced fight; fundamentals decide the outcome.';

    return {
      id: apiBoss?.id ?? `meta-${meta.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name: apiBoss?.name ?? meta.name,
      region: apiBoss?.region || meta.region,
      location: apiBoss?.location || meta.region,
      healthPoints: apiBoss?.healthPoints || 'Unknown',
      image: apiBoss?.image ?? null,
      drops: apiBoss?.drops ?? [],
      tier,
      score,
      weaknesses: meta.weaknesses,
      resistances: meta.resistances,
      reason,
      tacticalNote: meta.tacticalNote,
      apiBoss,
    };
  });

  const grouped: Record<MatchupTier, EvaluatedBossMatchup[]> = {
    good: evaluated.filter((b) => b.tier === 'good').sort((a, b) => b.score - a.score),
    neutral: evaluated.filter((b) => b.tier === 'neutral').sort((a, b) => b.score - a.score),
    bad: evaluated.filter((b) => b.tier === 'bad').sort((a, b) => a.score - b.score),
  };

  return grouped;
}
