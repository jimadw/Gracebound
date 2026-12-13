import type {
  ApiBoss,
  ApiClass,
  ApiItem,
  ApiTalisman,
  ApiWeapon,
  ConcreteWikiCategory,
  WikiCategory,
  WikiEntry,
} from '../types/eldenRing';
import { getCached, setCached } from './cache';

const SEARCH_CACHE_TTL_MS = 1000 * 60 * 30;

export class ApiError extends Error {
  public readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const FALLBACK_CLASSES: ApiClass[] = [
  {
    id: 'fallback-samurai',
    name: 'Samurai',
    image: null,
    description: 'A capable fighter from the distant Land of Reeds.',
    level: 9,
    stats: { vigor: 12, mind: 11, endurance: 13, strength: 12, dexterity: 15, intelligence: 9, faith: 8, arcane: 8 },
  },
  {
    id: 'fallback-vagabond',
    name: 'Vagabond',
    image: null,
    description: 'A knight exiled from their homeland to wander.',
    level: 9,
    stats: { vigor: 15, mind: 10, endurance: 11, strength: 14, dexterity: 13, intelligence: 9, faith: 9, arcane: 7 },
  },
  {
    id: 'fallback-hero',
    name: 'Hero',
    image: null,
    description: 'A stalwart hero, at home with a battleaxe.',
    level: 7,
    stats: { vigor: 14, mind: 9, endurance: 12, strength: 16, dexterity: 9, intelligence: 7, faith: 8, arcane: 11 },
  },
  {
    id: 'fallback-warrior',
    name: 'Warrior',
    image: null,
    description: 'A twinblade wielding warrior from a nomadic tribe.',
    level: 8,
    stats: { vigor: 11, mind: 12, endurance: 11, strength: 10, dexterity: 16, intelligence: 10, faith: 8, arcane: 9 },
  },
  {
    id: 'fallback-astrologer',
    name: 'Astrologer',
    image: null,
    description: 'A scholar who reads fate in the stars.',
    level: 6,
    stats: { vigor: 9, mind: 15, endurance: 9, strength: 8, dexterity: 12, intelligence: 16, faith: 7, arcane: 9 },
  },
  {
    id: 'fallback-prophet',
    name: 'Prophet',
    image: null,
    description: 'A seer ostracized for inauspicious prophecies.',
    level: 7,
    stats: { vigor: 10, mind: 14, endurance: 8, strength: 11, dexterity: 10, intelligence: 7, faith: 16, arcane: 10 },
  },
  {
    id: 'fallback-bandit',
    name: 'Bandit',
    image: null,
    description: 'A dangerous bandit who strikes for weak points.',
    level: 5,
    stats: { vigor: 10, mind: 11, endurance: 10, strength: 9, dexterity: 13, intelligence: 9, faith: 8, arcane: 14 },
  },
  {
    id: 'fallback-prisoner',
    name: 'Prisoner',
    image: null,
    description: 'A prisoner bound in an iron mask.',
    level: 9,
    stats: { vigor: 11, mind: 12, endurance: 11, strength: 11, dexterity: 14, intelligence: 14, faith: 6, arcane: 9 },
  },
  {
    id: 'fallback-confessor',
    name: 'Confessor',
    image: null,
    description: 'A church spy adept at covert operations.',
    level: 10,
    stats: { vigor: 10, mind: 13, endurance: 10, strength: 12, dexterity: 12, intelligence: 9, faith: 14, arcane: 9 },
  },
  {
    id: 'fallback-wretch',
    name: 'Wretch',
    image: null,
    description: 'A poor, purposeless sod, naked as the day they were born.',
    level: 1,
    stats: { vigor: 10, mind: 10, endurance: 10, strength: 10, dexterity: 10, intelligence: 10, faith: 10, arcane: 10 },
  },
];

function getBundledData() {
  if (typeof window !== 'undefined' && window.FAN_API_DATA) {
    return window.FAN_API_DATA;
  }
  return null;
}

function getCategoryList(category: ConcreteWikiCategory): WikiEntry[] {
  const bundle = getBundledData();
  if (!bundle) return [];
  switch (category) {
    case 'bosses':
      return bundle.bosses as ApiBoss[];
    case 'weapons':
      return bundle.weapons as ApiWeapon[];
    case 'items':
      return bundle.items as ApiItem[];
    case 'talismans':
      return bundle.talismans as ApiTalisman[];
  }
}

function matchesQuery(entry: WikiEntry, q: string): boolean {
  if (!q) return true;
  if (entry.name.toLowerCase().includes(q)) return true;
  if (entry.description.toLowerCase().includes(q)) return true;
  if (entry.kind === 'bosses') {
    return (
      entry.location.toLowerCase().includes(q) ||
      entry.region.toLowerCase().includes(q)
    );
  }
  if (entry.kind === 'weapons') {
    return entry.category.toLowerCase().includes(q);
  }
  if (entry.kind === 'items') {
    return (
      entry.type.toLowerCase().includes(q) ||
      entry.effect.toLowerCase().includes(q)
    );
  }
  return entry.effect.toLowerCase().includes(q);
}

function sortByRelevance(entries: WikiEntry[], q: string): WikiEntry[] {
  if (!q) return entries;
  return [...entries].sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    const aRank = aName === q ? 0 : aName.startsWith(q) ? 1 : aName.includes(q) ? 2 : 3;
    const bRank = bName === q ? 0 : bName.startsWith(q) ? 1 : bName.includes(q) ? 2 : 3;
    if (aRank !== bRank) return aRank - bRank;
    return aName.localeCompare(bName);
  });
}

function pickFeaturedBrowse(category: ConcreteWikiCategory, list: WikiEntry[], limit: number): WikiEntry[] {
  const featuredByKind: Record<ConcreteWikiCategory, string[]> = {
    weapons: [
      'uchigatana',
      'moonveil',
      "bloodhound's fang",
      'greatsword',
      'rivers of blood',
      'blasphemous blade',
      'dark moon greatsword',
      'claymore',
      'nagakiba',
      'sword of night and flame',
      'reduvia',
      'giant-crusher',
    ],
    bosses: [
      'malenia, blade of miquella',
      'starscourge radahn',
      'margit, the fell omen',
      'godrick the grafted',
      'rennala, queen of the full moon',
      'morgott, the omen king',
      'maliketh, the black blade',
      'mohg, lord of blood',
      'fire giant',
      'dragonlord placidusax',
    ],
    talismans: [
      "erdtree's favor",
      'green turtle talisman',
      'shard of alexander',
      'dragoncrest greatshield talisman',
      'crimson amber medallion',
      'radagon icon',
      "lord of blood's exultation",
      'winged sword insignia',
    ],
    items: [
      'flask of crimson tears',
      'flask of cerulean tears',
      'flask of wondrous physick',
      'rune arc',
      'larval tear',
      'somber ancient dragon smithing stone',
      'ancient dragon smithing stone',
      'golden seed',
    ],
  };

  const priorityNames = featuredByKind[category];
  const featured = priorityNames
    .map((name) => list.find((e) => e.name.toLowerCase() === name))
    .filter((e): e is WikiEntry => Boolean(e));

  const seenIds = new Set(featured.map((e) => e.id));
  const rest = list.filter((e) => !seenIds.has(e.id));
  return [...featured, ...rest].slice(0, limit);
}

export async function searchWiki(
  query: string,
  category: WikiCategory,
  _signal?: AbortSignal
): Promise<{ entries: WikiEntry[]; fromCache: boolean; partialError?: string }> {
  const bundle = getBundledData();
  if (!bundle) {
    throw new ApiError(
      'Local Elden Ring data bundle failed to load. Please ensure ./data/fanapi-bundle.js is present.'
    );
  }

  const q = query.trim().toLowerCase();
  const cacheKey = `local-wiki:${category}:${q}`;
  const cached = getCached<WikiEntry[]>(cacheKey);
  if (cached) {
    return { entries: cached, fromCache: true };
  }

  let results: WikiEntry[];

  if (category !== 'all') {
    const list = getCategoryList(category);
    results = q
      ? sortByRelevance(list.filter((e) => matchesQuery(e, q)), q).slice(0, 60)
      : pickFeaturedBrowse(category, list, 48);
  } else {
    const categories: ConcreteWikiCategory[] = ['weapons', 'bosses', 'talismans', 'items'];
    if (q) {
      const combined = categories.flatMap((cat) =>
        getCategoryList(cat).filter((e) => matchesQuery(e, q))
      );
      results = sortByRelevance(combined, q).slice(0, 60);
    } else {
      results = categories.flatMap((cat) =>
        pickFeaturedBrowse(cat, getCategoryList(cat), 8)
      );
    }
  }

  setCached(cacheKey, results, SEARCH_CACHE_TTL_MS);
  return { entries: results, fromCache: true };
}

export async function fetchAllWeapons(): Promise<{ weapons: ApiWeapon[]; fromCache: boolean }> {
  const bundle = getBundledData();
  if (!bundle) {
    throw new ApiError('Local weapon catalog is unavailable.');
  }
  return { weapons: bundle.weapons, fromCache: true };
}

export async function fetchAllBosses(): Promise<{ bosses: ApiBoss[]; fromCache: boolean }> {
  const bundle = getBundledData();
  if (!bundle) {
    throw new ApiError('Local boss catalog is unavailable.');
  }
  return { bosses: bundle.bosses, fromCache: true };
}

export async function fetchStartingClasses(): Promise<{
  classes: ApiClass[];
  fromCache: boolean;
  usedFallback?: boolean;
}> {
  const bundle = getBundledData();
  if (bundle && Array.isArray(bundle.classes) && bundle.classes.length >= 8) {
    return { classes: bundle.classes, fromCache: true };
  }
  return { classes: FALLBACK_CLASSES, fromCache: true, usedFallback: true };
}
