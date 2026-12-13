import { describe, expect, it } from 'vitest';
import type { ApiWeapon } from '../../types/eldenRing';
import { computeOptimalAllocation, evaluateBossMatchups } from '../battleAdvisor';
import { checkWeaponRequirements, STAT_KEYS } from '../eldenRingMechanics';

const UCHIGATANA: ApiWeapon = {
  id: 'w-uchi',
  kind: 'weapons',
  name: 'Uchigatana',
  image: null,
  description: 'A katana with a long single-edged curved blade that causes blood loss.',
  category: 'Katana',
  weight: 5.5,
  attack: [{ name: 'Phy', amount: 115 }],
  defence: [{ name: 'Phy', amount: 45 }],
  scalesWith: [
    { name: 'Dex', scaling: 'D' },
    { name: 'Str', scaling: 'D' },
  ],
  requiredAttributes: [
    { name: 'Str', amount: 11 },
    { name: 'Dex', amount: 15 },
  ],
};

describe('battleAdvisor', () => {
  it.each([80, 120, 150])(
    'hits exact target Rune Level %i and satisfies weapon requirements & bounds',
    (targetLevel) => {
      const result = computeOptimalAllocation({
        playstyleId: 'aggressive',
        mainStat: 'dexterity',
        weapon: UCHIGATANA,
        targetLevel,
      });

      expect(result.actualLevel).toBe(targetLevel);
      expect(checkWeaponRequirements(result.stats, UCHIGATANA, false).allMet).toBe(true);

      for (const stat of STAT_KEYS) {
        expect(result.stats[stat]).toBeGreaterThanOrEqual(result.recommendedClass.stats[stat]);
        expect(result.stats[stat]).toBeLessThanOrEqual(99);
      }

      // Sanity: at RL 120+, Vigor should be at least 45 and Dexterity strong
      if (targetLevel >= 120) {
        expect(result.stats.vigor).toBeGreaterThanOrEqual(45);
        expect(result.stats.dexterity).toBeGreaterThanOrEqual(45);
      }
    }
  );

  it('categorizes boss matchups into good, neutral, and bad buckets cleanly', () => {
    const matchups = evaluateBossMatchups({
      apiBosses: [],
      playstyleId: 'spellblade',
      mainStat: 'intelligence',
      weapon: null,
    });

    // Rennala heavily resists Magic and punishes spellblade
    expect(matchups.bad.some((b) => b.name.includes('Rennala'))).toBe(true);
    expect(matchups.good.length + matchups.neutral.length + matchups.bad.length).toBeGreaterThan(15);
  });
});
