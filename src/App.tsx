import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ApiBoss,
  ApiClass,
  ApiWeapon,
  AppMode,
  BuildStats,
  DamageStatKey,
  WikiEntry,
} from './types/eldenRing';
import {
  FALLBACK_CLASSES,
  fetchAllBosses,
  fetchAllWeapons,
  fetchStartingClasses,
} from './services/eldenRingApi';
import { inferWeaponPrimaryStat } from './engine/eldenRingMechanics';
import { resolveWikiEntryMapPin, type ResolvedMapPin } from './engine/mapResolver';
import { TopNav } from './components/TopNav';
import { WikiSearchMode } from './components/wiki/WikiSearchMode';
import { BattleAdvisorMode } from './components/advisor/BattleAdvisorMode';
import { BuildRaterMode } from './components/rater/BuildRaterMode';

const DEFAULT_RATER_STATS: BuildStats = {
  vigor: 40,
  mind: 18,
  endurance: 24,
  strength: 18,
  dexterity: 45,
  intelligence: 9,
  faith: 8,
  arcane: 8,
};

export function App() {
  const [activeMode, setActiveMode] = useState<AppMode>('wiki');
  const mainRef = useRef<HTMLElement>(null);

  const scrollToTop = useCallback(() => {
    const runScroll = () => {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (mainRef.current) {
        if (typeof mainRef.current.scrollTo === 'function') {
          mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          mainRef.current.scrollTop = 0;
        }
      }
    };
    runScroll();
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(runScroll);
    }
  }, []);

  const handleModeChange = useCallback(
    (nextMode: AppMode) => {
      setActiveMode(nextMode);
      scrollToTop();
    },
    [scrollToTop]
  );

  // Shared Fan API catalogs for Battle Advisor & Build Rater (cached silently in client storage)
  const [weapons, setWeapons] = useState<ApiWeapon[]>([]);
  const [bosses, setBosses] = useState<ApiBoss[]>([]);
  const [classes, setClasses] = useState<ApiClass[]>(FALLBACK_CLASSES);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogRetryTick, setCatalogRetryTick] = useState(0);

  // Battle Advisor state
  const [playstyleId, setPlaystyleId] = useState('aggressive');
  const [mainStat, setMainStat] = useState<DamageStatKey>('dexterity');
  const [advisorWeapon, setAdvisorWeapon] = useState<ApiWeapon | null>(null);
  const [targetLevel, setTargetLevel] = useState(120);
  const [highlightedMarkerId, setHighlightedMarkerId] = useState<string | null>(null);
  const [customMapPin, setCustomMapPin] = useState<ResolvedMapPin | null>(null);
  const [advisorContextNote, setAdvisorContextNote] = useState<string | null>(null);

  // Build Rater state
  const [raterClass, setRaterClass] = useState<ApiClass>(FALLBACK_CLASSES[0]);
  const [raterStats, setRaterStats] = useState<BuildStats>(DEFAULT_RATER_STATS);
  const [raterWeapon, setRaterWeapon] = useState<ApiWeapon | null>(null);

  useEffect(() => {
    let active = true;
    async function loadCatalogs() {
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const [weaponsRes, bossesRes, classesRes] = await Promise.all([
          fetchAllWeapons(),
          fetchAllBosses(),
          fetchStartingClasses(),
        ]);
        if (!active) return;

        setWeapons(weaponsRes.weapons);
        setBosses(bossesRes.bosses);
        setClasses(classesRes.classes);

        const samurai =
          classesRes.classes.find((c) => c.name.toLowerCase() === 'samurai') ??
          classesRes.classes[0];
        if (samurai) {
          setRaterClass((prev) =>
            prev.id.startsWith('fallback-') ? samurai : prev
          );
        }

        const uchigatana =
          weaponsRes.weapons.find((w) => w.name.toLowerCase() === 'uchigatana') ??
          weaponsRes.weapons[0] ??
          null;

        if (uchigatana) {
          setAdvisorWeapon((prev) => prev ?? uchigatana);
          setRaterWeapon((prev) => prev ?? uchigatana);
        }
      } catch (err) {
        if (!active) return;
        setCatalogError(
          err instanceof Error
            ? err.message
            : 'Unable to load Elden Ring weapon and boss catalogs.'
        );
      } finally {
        if (active) setCatalogLoading(false);
      }
    }

    loadCatalogs();
    return () => {
      active = false;
    };
  }, [catalogRetryTick]);

  const handleOpenInAdvisor = (entry: WikiEntry) => {
    if (entry.kind === 'weapons') {
      setAdvisorWeapon(entry);
      const inferred = inferWeaponPrimaryStat(entry);
      setMainStat(inferred);
      setAdvisorContextNote(
        `Loaded ${entry.name} from Wiki Search and matched Primary Stat to ${inferred.toUpperCase()}.`
      );
      const pin = resolveWikiEntryMapPin(entry);
      if (pin) {
        setCustomMapPin(pin);
        setHighlightedMarkerId(pin.id);
      }
    } else if (entry.kind === 'bosses') {
      const pin = resolveWikiEntryMapPin(entry);
      if (pin) {
        setCustomMapPin(pin);
        setHighlightedMarkerId(pin.id);
      }
      setAdvisorContextNote(
        `Inspecting ${entry.name} (${entry.location}) in Battle Advisor — check Boss Matchups and the map highlight below.`
      );
    } else {
      setAdvisorContextNote(
        `Viewing Battle Advisor with ${entry.name} in mind: "${entry.effect}"`
      );
    }
    handleModeChange('advisor');
  };

  const handleHighlightOnMap = (entry: WikiEntry) => {
    const pin = resolveWikiEntryMapPin(entry);
    if (!pin) return;
    if (entry.kind === 'weapons') {
      setAdvisorWeapon(entry);
    }
    setCustomMapPin(pin);
    setHighlightedMarkerId(pin.id);
    setAdvisorContextNote(
      `Highlighted ${entry.name} in ${pin.region} (${pin.x}%, ${pin.y}%) on the Lands Between map.`
    );
    handleModeChange('advisor');
  };

  const handleSendBuildToRater = (payload: {
    stats: BuildStats;
    startingClass: ApiClass;
    weapon: ApiWeapon | null;
  }) => {
    setRaterClass(payload.startingClass);
    setRaterStats({ ...payload.stats });
    if (payload.weapon) {
      setRaterWeapon(payload.weapon);
    }
    handleModeChange('rater');
  };

  return (
    <div className="er-backdrop flex min-h-screen flex-col">
      <TopNav activeMode={activeMode} onModeChange={handleModeChange} />

      <main
        ref={mainRef}
        className="er-main-shell mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6"
      >
        {activeMode === 'wiki' && (
          <WikiSearchMode
            onOpenInAdvisor={handleOpenInAdvisor}
            onHighlightOnMap={handleHighlightOnMap}
          />
        )}

        {activeMode === 'advisor' && (
          <BattleAdvisorMode
            weapons={weapons}
            bosses={bosses}
            classes={classes}
            catalogLoading={catalogLoading}
            catalogError={catalogError}
            onRetryCatalog={() => setCatalogRetryTick((t) => t + 1)}
            playstyleId={playstyleId}
            onPlaystyleChange={setPlaystyleId}
            mainStat={mainStat}
            onMainStatChange={setMainStat}
            selectedWeapon={advisorWeapon}
            onSelectWeapon={setAdvisorWeapon}
            targetLevel={targetLevel}
            onTargetLevelChange={setTargetLevel}
            highlightedMarkerId={highlightedMarkerId}
            onSelectMarker={setHighlightedMarkerId}
            customMapPin={customMapPin}
            onSendBuildToRater={handleSendBuildToRater}
            focusContextNote={advisorContextNote}
            onDismissContextNote={() => setAdvisorContextNote(null)}
          />
        )}

        {activeMode === 'rater' && (
          <BuildRaterMode
            weapons={weapons}
            classes={classes}
            catalogLoading={catalogLoading}
            catalogError={catalogError}
            onRetryCatalog={() => setCatalogRetryTick((t) => t + 1)}
            startingClass={raterClass}
            onClassChange={setRaterClass}
            stats={raterStats}
            onStatsChange={setRaterStats}
            selectedWeapon={raterWeapon}
            onSelectWeapon={setRaterWeapon}
          />
        )}
      </main>

      <footer className="border-t border-[#c5a059]/15 bg-[#0d0c0a]/90 py-4 text-center text-xs text-[#8f8577]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>Gracebound — 100% Static Elden Ring Companion</span>
          <span>
            Game data provided by{' '}
            <a
              href="https://eldenring.fanapis.com/"
              target="_blank"
              rel="noreferrer"
              className="text-[#c5a059] underline-offset-2 hover:underline"
            >
              Elden Ring Fan API
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
