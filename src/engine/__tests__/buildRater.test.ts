import { describe, expect, it } from 'vitest';
import type { ApiWeapon, BuildStats } from '../../types/eldenRing';
import { computeSuggestedFix, rateBuild } from '../buildRater';
import { FALLBACK_CLASSES } from '../../services/eldenRingApi';
import { checkWeaponRequirements, STAT_KEYS } from '../eldenRingMechanics';

const MOONVEIL: ApiWeapon = {
  id: 'w-moonveil',
  kind: 'weapons',
  name: 'Moonveil',
  image: null,
  description: 'Katana forged of glintstone.',
  category: 'Katana',
  weight: 6.5,
  attack: [
    { name: 'Phy', amount: 73 },
    { name: 'Mag', amount: 87 },
  ],
  defence: [{ name: 'Phy', amount: 31 }],
  scalesWith: [
    { name: 'Int', scaling: 'C' },
    { name: 'Dex', scaling: 'D' },
    { name: 'Str', scaling: 'E' },
  ],
  requiredAttributes: [
    { name: 'Str', amount: 12 },
    { name: 'Dex', amount: 18 },
    { name: 'Int', amount: 23 },
  ],
};

describe('buildRater', () => {
  const samurai = FALLBACK_CLASSES.find((c) => c.name === 'Samurai')!;

  it('penalizes glass-cannon low vigor and unmet weapon requirements, and Suggested Fix improves score', () => {
    const flawedStats: BuildStats = {
      vigor: 18,
      mind: 20,
      endurance: 15,
      strength: 12,
      dexterity: 15, // below Moonveil 18 DEX
      intelligence: 18, // below Moonveil 23 INT
      faith: 45, // wasted off-scaling stat
      arcane: 55, // wasted off-scaling stat
    };

    const before = rateBuild({
      stats: flawedStats,
      startingClass: samurai,
      weapon: MOONVEIL,
      twoHanded: false,
    });

    expect(before.weaponCheck.allMet).toBe(false);
    expect(before.overallScore).toBeLessThan(60);
    expect(before.suggestions.some((s) => s.severity === 'critical')).toBe(true);

    const fix = computeSuggestedFix({
      stats: flawedStats,
      startingClass: samurai,
      weapon: MOONVEIL,
      twoHanded: false,
    });

    // Respects class floors and 99 hard cap
    for (const stat of STAT_KEYS) {
      expect(fix.fixedStats[stat]).toBeGreaterThanOrEqual(samurai.stats[stat]);
      expect(fix.fixedStats[stat]).toBeLessThanOrEqual(99);
    }

    // Meets weapon requirements now
    expect(checkWeaponRequirements(fix.fixedStats, MOONVEIL, false).allMet).toBe(true);

    const after = rateBuild({
      stats: fix.fixedStats,
      startingClass: samurai,
      weapon: MOONVEIL,
      twoHanded: false,
    });

    expect(after.overallScore).toBeGreaterThan(before.overallScore + 25);
    expect(['S', 'A']).toContain(after.grade);
  });

  it('flags diminishing returns past Vigor 60 and Intelligence 80', () => {
    const overcapped: BuildStats = {
      vigor: 85,
      mind: 25,
      endurance: 22,
      strength: 12,
      dexterity: 20,
      intelligence: 95,
      faith: 8,
      arcane: 8,
    };

    const rating = rateBuild({
      stats: overcapped,
      startingClass: samurai,
      weapon: MOONVEIL,
      twoHanded: false,
    });

    expect(rating.subScores.statEfficiency).toBeLessThan(70);
    expect(rating.suggestions.some((s) => s.id === 'overcap-vigor')).toBe(true);
    expect(rating.suggestions.some((s) => s.id === 'overcap-intelligence')).toBe(true);
  });
});
