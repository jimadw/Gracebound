import { describe, expect, it } from 'vitest';
import type { ApiWeapon, BuildStats } from '../../types/eldenRing';
import {
  calculateRuneLevel,
  checkWeaponRequirements,
  estimateHp,
  getSoftCapStatus,
} from '../eldenRingMechanics';
import { FALLBACK_CLASSES } from '../../services/eldenRingApi';

const SAMPLE_GREATSWORD: ApiWeapon = {
  id: 'w-gs',
  kind: 'weapons',
  name: 'Greatsword',
  image: null,
  description: 'A colossal steel blade.',
  category: 'Colossal Sword',
  weight: 23,
  attack: [{ name: 'Phy', amount: 164 }],
  defence: [{ name: 'Phy', amount: 84 }],
  scalesWith: [
    { name: 'Str', scaling: 'C' },
    { name: 'Dex', scaling: 'E' },
  ],
  requiredAttributes: [
    { name: 'Str', amount: 31 },
    { name: 'Dex', amount: 12 },
  ],
};

describe('eldenRingMechanics', () => {
  it('computes exact Rune Levels for all 10 starting classes', () => {
    for (const cls of FALLBACK_CLASSES) {
      expect(calculateRuneLevel(cls.stats)).toBe(cls.level);
    }
  });

  it('matches key Elden Ring HP benchmarks at Vigor 40 and 60', () => {
    expect(estimateHp(40)).toBe(1450);
    expect(estimateHp(60)).toBe(1900);
    expect(estimateHp(99)).toBe(2100);
  });

  it('classifies soft caps accurately', () => {
    expect(getSoftCapStatus('vigor', 25).tier).toBe('base');
    expect(getSoftCapStatus('vigor', 45).tier).toBe('growing');
    expect(getSoftCapStatus('vigor', 60).tier).toBe('softcap');
    expect(getSoftCapStatus('vigor', 75).tier).toBe('diminishing');
  });

  it('applies +50% effective Strength bonus when two-handing', () => {
    const stats: BuildStats = {
      vigor: 40,
      mind: 12,
      endurance: 25,
      strength: 21, // 21 * 1.5 = 31.5 -> 31 effective STR
      dexterity: 12,
      intelligence: 9,
      faith: 8,
      arcane: 8,
    };

    const oneHanded = checkWeaponRequirements(stats, SAMPLE_GREATSWORD, false);
    expect(oneHanded.allMet).toBe(false);
    expect(oneHanded.totalDeficit).toBe(10);

    const twoHanded = checkWeaponRequirements(stats, SAMPLE_GREATSWORD, true);
    expect(twoHanded.allMet).toBe(true);
    expect(twoHanded.totalDeficit).toBe(0);
  });
});
