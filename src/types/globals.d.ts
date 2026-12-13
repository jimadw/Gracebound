import type {
  ApiBoss,
  ApiClass,
  ApiItem,
  ApiTalisman,
  ApiWeapon,
  BossMatchupMeta,
  MapPinCoordinate,
  PlaystyleMeta,
} from './eldenRing';

export interface FanApiDataBundle {
  generatedAt: string;
  source: string;
  bosses: ApiBoss[];
  weapons: ApiWeapon[];
  items: ApiItem[];
  talismans: ApiTalisman[];
  classes: ApiClass[];
}

export interface AppDataBundle {
  playstyles: PlaystyleMeta[];
  bossMatchups: BossMatchupMeta[];
  mapCoordinates: {
    mapImage: string;
    aspectRatio: string;
    regions: Record<string, { x: number; y: number }>;
    bossPins: Record<string, MapPinCoordinate>;
    weaponDropPins: Record<string, MapPinCoordinate>;
  };
}

declare global {
  interface Window {
    FAN_API_DATA?: FanApiDataBundle;
    APP_DATA?: AppDataBundle;
  }
}

export {};
