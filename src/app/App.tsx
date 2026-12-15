import { getShiftActionBudget } from "../game/engine/selectors";
import { formatAsche } from "../game/engine/currency";
import { useCafeOperation } from "./useCafeOperation";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { gameReducer } from "../game/engine/reducer";
import { createFreshRunState } from "../game/engine/gameState";
import {
  BOOT_ACK_KEY,
  clearLegacySaves,
  deleteLocalGameData,
  getBrowserStorage,
  preserveRejectedPreviousSave,
  readGameSave,
  saveGameState,
  type GameLoadResult,
  type StorageLike
} from "../game/engine/save";
import type { GameState } from "../game/types/game";
import { weekOneAchievements } from "../game/data/achievements";
import type { AchievementDefinition } from "../game/types/content";
import { AchievementToast } from "../ui/components/AchievementToast";
import { ActionPanel } from "../ui/components/ActionPanel";
import { CafePlaceholder } from "../ui/cafe/CafePlaceholder";
import { IntroSequence } from "../ui/components/IntroSequence";
import { OptionsMenu } from "../ui/components/OptionsMenu";
import { PrivacyDialog, type DeletionStatus } from "../ui/components/PrivacyNotice";
import { StorageStatusMessage } from "../ui/components/StorageStatusMessage";
import {
  resolveStorageStatusAfterSave,
  type StorageStatusKind
} from "../ui/components/storageStatus";
import { DayProgressPanel } from "../ui/panels/DayProgressPanel";
import { ResourceHud } from "../ui/panels/ResourceHud";

function readBootAck(storage: StorageLike | null): boolean {
  if (!storage) {
    return false;
  }
  try {
    return storage.getItem(BOOT_ACK_KEY) === "1";
  } catch {
    return false;
  }
}

export function App() {
  const isArcanaPreview = typeof window !== "undefined" &&
    new URLSearchParams(window.location?.search).get("intro") === "arcana";
  const isOfflineApp = typeof window !== "undefined" && window.location?.protocol === "cafe-offline:";
  const storage = useMemo(() => isArcanaPreview ? null : getBrowserStorage(), [isArcanaPreview]);
  const [session, setSession] = useState(0);
  const [deletionStatus, setDeletionStatus] = useState<DeletionStatus | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deletionChannel = useRef<BroadcastChannel>(null);

  useEffect(() => {
    if (!storage || isOfflineApp || typeof window.BroadcastChannel !== "function") return;
    const channel = new window.BroadcastChannel("cafe-apokalypso.game-data");
    deletionChannel.current = channel;
    channel.onmessage = (event: MessageEvent<unknown>) => {
      if (event.data === "deleted") {
        setDeletionStatus("deleted");
        setSession((current) => current + 1);
      }
    };
    return () => {
      deletionChannel.current = null;
      channel.close();
    };
  }, [storage, isOfflineApp]);

  function deleteGameData() {
    if (!storage) {
      setDeletionStatus("unavailable");
      return;
    }

    const result = deleteLocalGameData(storage);
    setDeletionStatus(result.ok ? "deleted" : "failed");
    setSession((current) => current + 1);
    if (result.ok) deletionChannel.current?.postMessage("deleted");
  }

  return (
    <>
      <GameSession
        key={session}
        storage={deletionStatus === "failed" ? null : storage}
        startFresh={session > 0}
        isArcanaPreview={isArcanaPreview}
        onOpenPrivacy={() => dialogRef.current?.showModal()}
      />
      {!isArcanaPreview && (
        <PrivacyDialog dialogRef={dialogRef} showHosting={!isOfflineApp}
          status={deletionStatus} onDelete={deleteGameData} />
      )}
    </>
  );
}

function GameSession({ storage, startFresh, isArcanaPreview, onOpenPrivacy }: {
  storage: StorageLike | null;
  startFresh: boolean;
  isArcanaPreview: boolean;
  onOpenPrivacy: () => void;
}) {
  const [optionsPanel, setOptionsPanel] = useState<HTMLDivElement | null>(null);
  const [initialSave] = useState<GameLoadResult | null>(() => {
    if (!storage) return null;
    return startFresh ? { status: "missing" } : readGameSave(storage);
  });
  const [storageStatus, setStorageStatus] = useState<StorageStatusKind | null>(() => {
    if (!initialSave) return "unavailable";
    if (initialSave.status !== "load-failed") return null;
    return initialSave.previousSaveReadFailed ? "previous-save-unprotected" : "load-failed";
  });
  const [gameState, dispatch] = useReducer(gameReducer, initialSave, (save) =>
    save?.status === "loaded" ? save.state : createFreshRunState()
  );
  // Skip the untouched default state and states already written by this session.
  const lastSavedState = useRef<GameState | null>(initialSave?.status === "loaded" ? null : gameState);

  const canAutoSave = storageStatus !== "load-failed" &&
    storageStatus !== "previous-save-unprotected" && storageStatus !== "protected-reset-failed";

  useEffect(() => {
    if (!storage || initialSave?.status !== "load-failed" ||
        initialSave.rejectedPreviousSave === undefined ||
        preserveRejectedPreviousSave(storage, initialSave.rejectedPreviousSave)) {
      return;
    }

    let active = true;
    queueMicrotask(() => {
      if (active) setStorageStatus("previous-save-unprotected");
    });
    return () => { active = false; };
  }, [initialSave, storage]);

  useEffect(() => {
    if (storage && canAutoSave && gameState !== lastSavedState.current) {
      const result = saveGameState(gameState, storage);
      if (result.ok) lastSavedState.current = gameState;
      setStorageStatus((currentStatus) => resolveStorageStatusAfterSave(currentStatus, result.ok));
    }
  }, [gameState, storage, canAutoSave]);

  useCafeOperation(gameState, dispatch, canAutoSave && (storageStatus === null || storageStatus === "unavailable"));

  // Achievement toast queue — detect newly unlocked achievements each render
  const seenAchievementsRef = useRef<readonly string[]>(gameState.unlockedAchievements);
  const [achievementQueue, setAchievementQueue] = useState<AchievementDefinition[]>([]);
  useEffect(() => {
    const seen = seenAchievementsRef.current;
    const newIds = gameState.unlockedAchievements.filter(id => !seen.includes(id));
    if (newIds.length > 0) {
      const newDefs = weekOneAchievements.filter(a => newIds.includes(a.id));
      setAchievementQueue(q => [...q, ...newDefs]);
      seenAchievementsRef.current = gameState.unlockedAchievements;
    }
  }, [gameState.unlockedAchievements]);

  // Day 7 keeps focus in the café through its report and letter.
  const closureHeadingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (gameState.cafeClosed && !gameState.demoComplete) {
      closureHeadingRef.current?.focus();
    }
  }, [gameState.cafeClosed, gameState.demoComplete]);

  // Boot splash: show before Day 1 of a fresh run, once per browser run. The
  // ack flag is cleared on reset so a replay re-shows it (roguelite tone).
  const isFreshDayOne =
    gameState.day === 1 &&
    gameState.dayPhase === "setup" &&
    !gameState.demoComplete &&
    !gameState.cafeClosed &&
    gameState.dayManagement.customersServed === 0;
  const [bootAcknowledged, setBootAcknowledged] = useState(() => !startFresh && readBootAck(storage));
  const showBoot = isFreshDayOne && !bootAcknowledged;

  function dismissBoot() {
    if (storage) {
      try {
        storage.setItem(BOOT_ACK_KEY, "1");
      } catch {
        // ignore — boot just re-shows on reload if storage is unavailable
      }
    }
    setBootAcknowledged(true);
  }

  function handleReset() {
    const prompt = storage
      ? "Start over from Day 1? This replaces the browser save used by this version."
      : "Start over from Day 1? Browser storage is unavailable. The new week will only last until you reload or close the game.";
    if (!window.confirm(prompt)) {
      return;
    }

    const freshState = createFreshRunState();
    if (storage) {
      if (!saveGameState(freshState, storage).ok) {
        setStorageStatus(canAutoSave ? "reset-failed" : "protected-reset-failed");
        return;
      }
      lastSavedState.current = freshState;

      let cleanupFailed = !clearLegacySaves(storage).ok;
      try {
        storage.removeItem(BOOT_ACK_KEY);
      } catch {
        cleanupFailed = true;
      }
      setStorageStatus(cleanupFailed ? "cleanup-failed" : null);
    }

    setBootAcknowledged(false);
    setAchievementQueue([]);
    seenAchievementsRef.current = [];
    dispatch({ type: "reset_game", freshState });
  }

  const dayDataAttr = gameState.day >= 6 ? String(gameState.day) : undefined;

  if (showBoot && (storageStatus === null || storageStatus === "unavailable")) {
    return (
      <main className="app-shell">
        <IntroSequence
          onComplete={dismissBoot}
          onOpenPrivacy={isArcanaPreview ? undefined : onOpenPrivacy}
          notice={!isArcanaPreview && storageStatus
            ? <StorageStatusMessage status={storageStatus} />
            : undefined}
        >
          <CafePlaceholder gameState={gameState} introActive />
        </IntroSequence>
      </main>
    );
  }

  return (
    <main className="app-shell" data-day={dayDataAttr}>
      <AchievementToast
        queue={achievementQueue}
        onDequeue={() => setAchievementQueue(q => q.slice(1))}
      />
      <DayTransitionBanner day={gameState.day} dayPhase={gameState.dayPhase} />

      <header className="hero-bar hero-bar--game" aria-labelledby="app-title">
        <h1 id="app-title">Café Apokalypso</h1>
        <div className="hero-bar__aside">
          <div className="shift-status">
            <div className="day-card" aria-label={`Current status: Day ${gameState.day}`}>
              <strong>Day {gameState.day}</strong>
              <span>{gameState.phaseLabel}</span>
            </div>
            <span>{formatAsche(gameState.resources.money)}</span>
            <span>Rep {gameState.resources.reputation}</span>
            <span>Actions {gameState.dayManagement.actionPointsRemaining}/{getShiftActionBudget(gameState)}</span>
            <button type="button" aria-label="Pause operation" title="Pause automatic operation"
              disabled={!gameState.dayManagement.operation?.running}
              onClick={() => dispatch({ type: "pause_operation" })}><span aria-hidden="true" /></button>
          </div>
          <OptionsMenu panelRef={setOptionsPanel} storage={storage}
            onOpenPrivacy={isArcanaPreview ? undefined : onOpenPrivacy} />
        </div>
      </header>

      <StorageStatusMessage status={storageStatus} />

      {gameState.cafeClosed ? (
        <section className="cafe-closed-banner" role="alert" aria-labelledby="cafe-closed-title">
          <p className="eyebrow">Café closed</p>
          <h2 id="cafe-closed-title" ref={closureHeadingRef} tabIndex={-1}>
            {gameState.closureReason === "money"
              ? "Out of money"
              : "Out of standing"}
          </h2>
          <p>
            {gameState.closureReason === "money"
              ? "The till ran dry and the café could no longer cover its day. This run is over."
              : "Reputation stayed at rock bottom for two days running, and the regulars stopped coming. This run is over."}
          </p>
          <button type="button" onClick={handleReset}>
            Start a new café
          </button>
        </section>
      ) : null}

      <section className="workspace-grid workspace-grid--cafe" aria-label="Game shell workspace">
        <CafePlaceholder
          gameState={gameState}
          onAction={dispatch}
          bohnStorage={storage}
          bohnOccluder={optionsPanel}
        />
        <ResourceHud gameState={gameState} secondary />
        <DayProgressPanel gameState={gameState} />
        <ActionPanel
          gameState={gameState}
          onUpgradeDecor={(slot) => dispatch({ type: "upgrade_decor", slot })}
          onBuyEquipment={(slot) => dispatch({ type: "buy_equipment", slot })}
          onBuyUpgrade={(upgradeId) => dispatch({ type: "buy_upgrade", upgradeId })}
          onResetGame={handleReset}
        />
      </section>

      {gameState.demoComplete && gameState.daySevenLetterOpened && (
        <section className="demo-complete-banner" aria-labelledby="demo-complete-title">
          <h2 id="demo-complete-title">Week one complete</h2>
          <button type="button" onClick={handleReset}>Replay week one</button>
        </section>
      )}

    </main>
  );
}

/** Announce the new day on a day change or on the first opening. */
function DayTransitionBanner({
  day,
  dayPhase
}: {
  day: number;
  dayPhase: "setup" | "day_start" | "open" | "day_end";
}) {
  const [previous, setPrevious] = useState({ day, dayPhase });
  const [banner, setBanner] = useState<number | null>(null);

  if (previous.day !== day || previous.dayPhase !== dayPhase) {
    setPrevious({ day, dayPhase });
    if (previous.day !== day || (previous.dayPhase === "setup" && dayPhase === "open")) {
      setBanner(day);
    } else if (dayPhase === "day_end" || dayPhase === "setup") {
      setBanner(null);
    }
  }

  useEffect(() => {
    if (!banner) {
      return;
    }
    const timer = setTimeout(() => setBanner(null), 1400);
    return () => clearTimeout(timer);
  }, [banner]);

  if (!banner) {
    return null;
  }

  return (
    <div
      key={banner}
      className="day-transition-banner"
      role="status"
      aria-live="polite"
    >
      <strong className="day-transition-banner__title">Day {banner}</strong>
    </div>
  );
}
