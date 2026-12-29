import { useEffect, useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { TAURI_COMMANDS, TAURI_EVENTS } from "../constants/tauri";
import type { CatalogItem, RelicDropMap } from "../types/items";

// ─── Singleton ────────────────────────────────────────────────────────────────
// One IPC call per consumer tree, shared by every module that needs the
// catalogue or relic-drop map.  Follows the worldstate.ts pattern exactly:
// module-level state, subscriber set, first subscriber triggers load.

type Snapshot = {
  catalog: CatalogItem[];
  relicDropMap: RelicDropMap;
  loaded: boolean;
};

let current: Snapshot = { catalog: [], relicDropMap: {}, loaded: false };
let inFlight: Promise<void> | null = null;
let listenerStarted = false;
const subscribers = new Set<(s: Snapshot) => void>();

function publish(next: Snapshot) {
  current = next;
  for (const notify of subscribers) notify(next);
}

function fetchOnce(): Promise<void> {
  inFlight ??= Promise.all([
    invoke<CatalogItem[]>(TAURI_COMMANDS.GET_ALL_ITEMS),
    invoke<RelicDropMap>("get_relic_drops"),
  ])
    .then(([catalog, relicDropMap]) => {
      publish({ catalog, relicDropMap, loaded: true });
    })
    .catch(() => {
      publish({ ...current, loaded: false });
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

// The explicit startup/manual refresh emits after rebuilding the Rust catalogue.
// Without this, an early consumer can stay on the tiny hardcoded fallback for the session.
// settings-updated also refetches: masteryExclude is applied server-side on every
// catalogue read, so a toggle (e.g. un-hiding Founders items) needs a refetch to show.
function ensureListener() {
  if (listenerStarted) return;
  listenerStarted = true;
  Promise.all([
    listen(TAURI_EVENTS.CATALOGUE_UPDATED, () => { inFlight = null; fetchOnce(); }),
    listen(TAURI_EVENTS.SETTINGS_UPDATED, () => { inFlight = null; fetchOnce(); }),
  ]).catch(() => {
    listenerStarted = false;
  });
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseCatalogReturn {
  catalog: CatalogItem[];
  relicDropMap: RelicDropMap;
  loaded: boolean;
  refresh: () => void;
}

export function useCatalog(): UseCatalogReturn {
  const [snapshot, setSnapshot] = useState(current);

  useEffect(() => {
    subscribers.add(setSnapshot);
    if (subscribers.size === 1) {
      ensureListener();
      fetchOnce();
    } else {
      setSnapshot(current);
    }
    return () => {
      subscribers.delete(setSnapshot);
    };
  }, []);

  const refresh = useCallback(() => {
    inFlight = null;
    fetchOnce();
  }, []);

  return { ...snapshot, refresh };
}
