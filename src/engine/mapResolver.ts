import type { MapPinCoordinate, WikiEntry } from '../types/eldenRing';

export interface ResolvedMapPin {
  id: string;
  label: string;
  x: number;
  y: number;
  region: string;
  kind: 'boss' | 'weapon' | 'region';
  detail?: string;
}

function getMapCoords() {
  const coords = typeof window !== 'undefined' ? window.APP_DATA?.mapCoordinates : undefined;
  return {
    mapImage: coords?.mapImage ?? './maps/lands-between-map.svg',
    regions: (coords?.regions ?? {}) as Record<string, { x: number; y: number }>,
    bossPins: (coords?.bossPins ?? {}) as Record<string, MapPinCoordinate>,
    weaponDropPins: (coords?.weaponDropPins ?? {}) as Record<string, MapPinCoordinate>,
  };
}

export function getMapImagePath(): string {
  return getMapCoords().mapImage;
}

export function resolveBossPin(bossName: string, fallbackLocation?: string): ResolvedMapPin | null {
  const { bossPins, regions } = getMapCoords();
  const lower = bossName.toLowerCase();

  for (const [key, coord] of Object.entries(bossPins)) {
    if (
      key.toLowerCase() === lower ||
      lower.includes(key.toLowerCase()) ||
      key.toLowerCase().includes(lower)
    ) {
      return {
        id: `boss-pin-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        label: bossName,
        x: coord.x,
        y: coord.y,
        region: coord.region,
        kind: 'boss',
      };
    }
  }

  if (fallbackLocation) {
    const locLower = fallbackLocation.toLowerCase();
    for (const [regionName, coord] of Object.entries(regions)) {
      if (locLower.includes(regionName.toLowerCase())) {
        return {
          id: `region-pin-${regionName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          label: bossName,
          x: coord.x,
          y: coord.y,
          region: regionName,
          kind: 'boss',
          detail: fallbackLocation,
        };
      }
    }
  }

  return null;
}

export function resolveWeaponDropPin(weaponName: string): ResolvedMapPin | null {
  const { weaponDropPins } = getMapCoords();
  const lower = weaponName.toLowerCase();
  for (const [key, coord] of Object.entries(weaponDropPins)) {
    if (key.toLowerCase() === lower || lower.includes(key.toLowerCase())) {
      return {
        id: `weapon-pin-${key.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        label: `${weaponName} Drop`,
        x: coord.x,
        y: coord.y,
        region: coord.region,
        kind: 'weapon',
        detail: coord.detail,
      };
    }
  }
  return null;
}

export function resolveWikiEntryMapPin(entry: WikiEntry): ResolvedMapPin | null {
  const { regions } = getMapCoords();
  if (entry.kind === 'bosses') {
    return resolveBossPin(entry.name, `${entry.region} ${entry.location}`);
  }
  if (entry.kind === 'weapons') {
    return resolveWeaponDropPin(entry.name);
  }
  const text = `${entry.name} ${entry.description}`.toLowerCase();
  for (const [regionName, coord] of Object.entries(regions)) {
    if (text.includes(regionName.toLowerCase())) {
      return {
        id: `entry-region-${entry.id}`,
        label: entry.name,
        x: coord.x,
        y: coord.y,
        region: regionName,
        kind: 'region',
        detail: `Associated with ${regionName}.`,
      };
    }
  }
  return null;
}
