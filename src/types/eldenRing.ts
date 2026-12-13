export type StatKey =
  | 'vigor'
  | 'mind'
  | 'endurance'
  | 'strength'
  | 'dexterity'
  | 'intelligence'
  | 'faith'
  | 'arcane';

export type DamageStatKey =
  | 'strength'
  | 'dexterity'
  | 'intelligence'
  | 'faith'
  | 'arcane';

export type BuildStats = Record<StatKey, number>;

export type WikiCategory = 'all' | 'bosses' | 'weapons' | 'items' | 'talismans';
export type ConcreteWikiCategory = Exclude<WikiCategory, 'all'>;

export interface StatAmount {
  name: string;
  amount: number;
}

export interface WeaponScaling {
  name: string;
  scaling: string;
}

export interface ApiBoss {
  id: string;
  kind: 'bosses';
  name: string;
  image: string | null;
  region: string;
  description: string;
  location: string;
  drops: string[];
  healthPoints: string;
}

export interface ApiWeapon {
  id: string;
  kind: 'weapons';
  name: string;
  image: string | null;
  description: string;
  category: string;
  weight: number;
  attack: StatAmount[];
  defence: StatAmount[];
  scalesWith: WeaponScaling[];
  requiredAttributes: StatAmount[];
}

export interface ApiItem {
  id: string;
  kind: 'items';
  name: string;
  image: string | null;
  description: string;
  type: string;
  effect: string;
}

export interface ApiTalisman {
  id: string;
  kind: 'talismans';
  name: string;
  image: string | null;
  description: string;
  effect: string;
}

export interface ApiClass {
  id: string;
  name: string;
  image: string | null;
  description: string;
  level: number;
  stats: BuildStats;
}

export type WikiEntry = ApiBoss | ApiWeapon | ApiItem | ApiTalisman;

export interface PlaystyleMeta {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  weights: {
    vigor: number;
    mind: number;
    endurance: number;
    primary: number;
    secondary: number;
  };
  minTargets: {
    vigor: number;
    mind: number;
    endurance: number;
  };
  preferredArchetypes: string[];
  recommendedTalismans: string[];
  combatLoop: Array<{
    phase: string;
    action: string;
  }>;
  tacticalTips: string[];
}

export interface BossMatchupMeta {
  name: string;
  aliases: string[];
  region: string;
  weaknesses: string[];
  resistances: string[];
  pace: 'slow' | 'medium' | 'fast';
  poiseProfile: 'low' | 'medium' | 'high';
  favorsPlaystyles: string[];
  punishesPlaystyles: string[];
  tacticalNote: string;
}

export interface MapPinCoordinate {
  x: number;
  y: number;
  region: string;
  detail?: string;
}

export type AppMode = 'wiki' | 'advisor' | 'rater';
