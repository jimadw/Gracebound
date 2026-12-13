import type { ApiWeapon, BuildStats, DamageStatKey, StatKey } from '../types/eldenRing';

export const STAT_KEYS: StatKey[] = [
  'vigor',
  'mind',
  'endurance',
  'strength',
  'dexterity',
  'intelligence',
  'faith',
  'arcane',
];

export const DAMAGE_STAT_KEYS: DamageStatKey[] = [
  'strength',
  'dexterity',
  'intelligence',
  'faith',
  'arcane',
];

export const STAT_LABELS: Record<StatKey, { name: string; short: string; description: string }> = {
  vigor: {
    name: 'Vigor',
    short: 'VIG',
    description: 'Governs maximum HP and Fire resistance.',
  },
  mind: {
    name: 'Mind',
    short: 'MND',
    description: 'Governs maximum FP for spells and Ashes of War.',
  },
  endurance: {
    name: 'Endurance',
    short: 'END',
    description: 'Governs Stamina and maximum Equip Load.',
  },
  strength: {
    name: 'Strength',
    short: 'STR',
    description: 'Heavy armament scaling; gains +50% effective value when two-handing.',
  },
  dexterity: {
    name: 'Dexterity',
    short: 'DEX',
    description: 'Agile armament scaling and faster spell casting speed.',
  },
  intelligence: {
    name: 'Intelligence',
    short: 'INT',
    description: 'Sorcery power and Magic/Frost armament scaling.',
  },
  faith: {
    name: 'Faith',
    short: 'FAI',
    description: 'Incantation power and Fire/Flame Art/Sacred scaling.',
  },
  arcane: {
    name: 'Arcane',
    short: 'ARC',
    description: 'Status buildup (Bleed/Poison), Occult scaling, and Discovery.',
  },
};

export interface SoftCapDefinition {
  firstCap: number;
  majorCap: number;
  hardPracticalCap: number;
  note: string;
}

export const SOFT_CAPS: Record<StatKey, SoftCapDefinition> = {
  vigor: {
    firstCap: 40,
    majorCap: 60,
    hardPracticalCap: 60,
    note: 'Soft caps at 40 (1,450 HP) and 60 (1,900 HP). Minimal gains past 60.',
  },
  mind: {
    firstCap: 38,
    majorCap: 55,
    hardPracticalCap: 60,
    note: '38 Mind matches one full +12 Cerulean Flask (220 FP); soft caps at 55–60.',
  },
  endurance: {
    firstCap: 25,
    majorCap: 50,
    hardPracticalCap: 60,
    note: 'Equip load soft caps at 25/60; Stamina soft caps at 30/50.',
  },
  strength: {
    firstCap: 20,
    majorCap: 55,
    hardPracticalCap: 80,
    note: 'Weapon AR soft caps at 55 and 80 (54 STR two-handed reaches 81 effective STR).',
  },
  dexterity: {
    firstCap: 20,
    majorCap: 55,
    hardPracticalCap: 80,
    note: 'Weapon AR soft caps at 55 and 80; cast speed caps at 70.',
  },
  intelligence: {
    firstCap: 20,
    majorCap: 50,
    hardPracticalCap: 80,
    note: 'Weapon affinity scaling soft caps at 50; Sorcery scaling caps at 60 and 80.',
  },
  faith: {
    firstCap: 20,
    majorCap: 50,
    hardPracticalCap: 80,
    note: 'Weapon affinity scaling soft caps at 50; Incantation scaling caps at 60 and 80.',
  },
  arcane: {
    firstCap: 45,
    majorCap: 60,
    hardPracticalCap: 80,
    note: 'Status buildup soft caps at 45 and 60; Occult AR caps at 50 and 80.',
  },
};

export type SoftCapTier = 'base' | 'growing' | 'softcap' | 'diminishing';

export interface SoftCapStatus {
  tier: SoftCapTier;
  label: string;
  detail: string;
}

export function getSoftCapStatus(stat: StatKey, value: number): SoftCapStatus {
  const cap = SOFT_CAPS[stat];
  if (value > cap.hardPracticalCap) {
    return {
      tier: 'diminishing',
      label: `Over Cap (>${cap.hardPracticalCap})`,
      detail: `Heavy diminishing returns past ${cap.hardPracticalCap}. ${cap.note}`,
    };
  }
  if (value >= cap.majorCap) {
    return {
      tier: 'softcap',
      label: `Soft Cap (${cap.majorCap})`,
      detail: `At or above major soft cap (${cap.majorCap}). ${cap.note}`,
    };
  }
  if (value >= cap.firstCap) {
    return {
      tier: 'growing',
      label: `Strong (${cap.firstCap}+)`,
      detail: `Passed initial milestone (${cap.firstCap}). ${cap.note}`,
    };
  }
  return {
    tier: 'base',
    label: `Below ${cap.firstCap}`,
    detail: cap.note,
  };
}

/**
 * Exact Elden Ring Rune Level formula:
 * Every starting class satisfies RL = sum(all 8 stats) - 79.
 */
export function calculateRuneLevel(stats: BuildStats): number {
  const total = STAT_KEYS.reduce((sum, key) => sum + stats[key], 0);
  return Math.max(1, total - 79);
}

/**
 * Piecewise accurate Elden Ring HP estimator matching key benchmarks:
 * 10 VIG ≈ 414, 20 ≈ 652, 40 = 1450, 60 = 1900, 99 = 2100.
 */
export function estimateHp(vigor: number): number {
  const v = Math.max(1, Math.min(99, vigor));
  if (v <= 25) {
    return Math.round(300 + 500 * Math.pow((v - 1) / 24, 1.5));
  }
  if (v <= 40) {
    return Math.round(800 + 650 * Math.pow((v - 25) / 15, 1.1));
  }
  if (v <= 60) {
    return Math.round(1450 + 450 * (1 - Math.pow(1 - (v - 40) / 20, 1.2)));
  }
  return Math.round(1900 + 200 * (1 - Math.pow(1 - (v - 60) / 39, 1.2)));
}

/**
 * Piecewise accurate Elden Ring FP estimator:
 * 10 MND ≈ 78, 20 ≈ 121, 38 = 220, 60 = 350, 99 = 450.
 */
export function estimateFp(mind: number): number {
  const m = Math.max(1, Math.min(99, mind));
  if (m <= 15) {
    return Math.round(50 + 45 * ((m - 1) / 14));
  }
  if (m <= 35) {
    return Math.round(95 + 105 * ((m - 15) / 20));
  }
  if (m <= 60) {
    return Math.round(200 + 150 * (1 - Math.pow(1 - (m - 35) / 25, 1.2)));
  }
  return Math.round(350 + 100 * ((m - 60) / 39));
}

/**
 * Piecewise accurate Elden Ring Stamina estimator:
 * 10 END ≈ 96, 30 = 130, 50 = 155, 99 = 170.
 */
export function estimateStamina(endurance: number): number {
  const e = Math.max(1, Math.min(99, endurance));
  if (e <= 15) {
    return Math.round(80 + 25 * ((e - 1) / 14));
  }
  if (e <= 30) {
    return Math.round(105 + 25 * ((e - 15) / 15));
  }
  if (e <= 50) {
    return Math.round(130 + 25 * ((e - 30) / 20));
  }
  return Math.round(155 + 15 * ((e - 50) / 49));
}

/**
 * Piecewise accurate Elden Ring Max Equip Load estimator:
 * 10 END ≈ 48.2, 25 = 72.0, 60 = 120.0, 99 = 160.0.
 */
export function estimateEquipLoad(endurance: number): number {
  const e = Math.max(1, Math.min(99, endurance));
  if (e <= 25) {
    return Number((45 + 27 * ((e - 8) / 17)).toFixed(1));
  }
  if (e <= 60) {
    return Number((72 + 48 * ((e - 25) / 35)).toFixed(1));
  }
  return Number((120 + 40 * ((e - 60) / 39)).toFixed(1));
}

export function mapApiStatName(rawName: string): DamageStatKey | null {
  const norm = rawName.trim().toLowerCase();
  if (norm.startsWith('str')) return 'strength';
  if (norm.startsWith('dex')) return 'dexterity';
  if (norm.startsWith('int')) return 'intelligence';
  if (norm.startsWith('fai') || norm.startsWith('fth')) return 'faith';
  if (norm.startsWith('arc')) return 'arcane';
  return null;
}

export const SCALING_GRADE_RANK: Record<string, number> = {
  S: 6,
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  '-': 0,
};

export function parseWeaponRequirements(weapon: ApiWeapon | null): Partial<Record<DamageStatKey, number>> {
  if (!weapon) return {};
  const result: Partial<Record<DamageStatKey, number>> = {};
  for (const req of weapon.requiredAttributes) {
    const stat = mapApiStatName(req.name);
    if (stat && req.amount > 0) {
      result[stat] = Math.max(result[stat] ?? 0, Math.round(req.amount));
    }
  }
  return result;
}

export interface ParsedScaling {
  stat: DamageStatKey;
  grade: string;
  rank: number;
}

export function parseWeaponScaling(weapon: ApiWeapon | null): ParsedScaling[] {
  if (!weapon) return [];
  const list: ParsedScaling[] = [];
  for (const sc of weapon.scalesWith) {
    const stat = mapApiStatName(sc.name);
    const grade = sc.scaling.trim().toUpperCase();
    const rank = SCALING_GRADE_RANK[grade] ?? 0;
    if (stat && rank > 0) {
      list.push({ stat, grade, rank });
    }
  }
  list.sort((a, b) => b.rank - a.rank);
  return list;
}

export interface RequirementCheckItem {
  stat: DamageStatKey;
  required: number;
  effectiveValue: number;
  actualValue: number;
  met: boolean;
  deficit: number;
  twoHandedBoosted: boolean;
}

export interface WeaponRequirementResult {
  allMet: boolean;
  totalDeficit: number;
  items: RequirementCheckItem[];
}

export function checkWeaponRequirements(
  stats: BuildStats,
  weapon: ApiWeapon | null,
  twoHanded = false
): WeaponRequirementResult {
  const reqs = parseWeaponRequirements(weapon);
  const items: RequirementCheckItem[] = [];

  for (const stat of DAMAGE_STAT_KEYS) {
    const required = reqs[stat] ?? 0;
    if (required <= 0) continue;
    const actualValue = stats[stat];
    const effectiveValue =
      stat === 'strength' && twoHanded ? Math.floor(actualValue * 1.5) : actualValue;
    const met = effectiveValue >= required;
    const deficit = met
      ? 0
      : stat === 'strength' && twoHanded
        ? Math.max(0, Math.ceil(required / 1.5) - actualValue)
        : required - actualValue;

    items.push({
      stat,
      required,
      effectiveValue,
      actualValue,
      met,
      deficit,
      twoHandedBoosted: stat === 'strength' && twoHanded,
    });
  }

  return {
    allMet: items.every((i) => i.met),
    totalDeficit: items.reduce((sum, i) => sum + i.deficit, 0),
    items,
  };
}

export function inferWeaponPrimaryStat(weapon: ApiWeapon | null): DamageStatKey {
  if (!weapon) return 'dexterity';
  const scalings = parseWeaponScaling(weapon);
  if (scalings.length > 0) {
    return scalings[0].stat;
  }
  const reqs = parseWeaponRequirements(weapon);
  let bestStat: DamageStatKey = 'dexterity';
  let bestVal = -1;
  for (const stat of DAMAGE_STAT_KEYS) {
    const val = reqs[stat] ?? 0;
    if (val > bestVal) {
      bestVal = val;
      bestStat = stat;
    }
  }
  return bestStat;
}
