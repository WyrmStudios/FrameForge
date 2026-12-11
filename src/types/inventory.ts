import type { CraftingJob, QuantityMap } from "./items";

export interface ModCopy {
  uniqueName: string;
  rank: number | null; // null = raw (RawUpgrades), number = from Upgrades (0 = installed-unranked)
  count: number;
}

export interface RawArchonShard {
  upgrade_type: string;
  color: string; // raw string from game JSON, e.g. "ACC_CRIMSON", "ACC_AZURE_TAUFORGED"
}

export interface ColorSwatch {
  name: string;
  hex: string;
  path: string;
}

export interface TraitValue {
  name: string;
  path: string;
}

export interface ResolvedCompanion {
  item_type: string;
  species: "kubrow" | "kavat" | "vulpaphyla" | "predasite";
  breed_name: string;
  pet_name?: string | null;
  body_type?: TraitValue | null;
  size?: string | null;
  // Fixed-length (4), one slot per colorLabels entry — a `null` slot means
  // that trait key was absent from the game data, not that it's unresolvable.
  colors: (ColorSwatch | null)[];
  pattern?: TraitValue | null;
  eye_color?: ColorSwatch | null;
  head_type?: TraitValue | null;
  tail_type?: TraitValue | null;
  gender?: string | null;
  is_puppy: boolean;
  prints_remaining?: number | null;
}

export interface ChangeLogEntry {
  id: number;
  unique_name: string;
  item_name: string;
  old_qty: number;
  new_qty: number;
  delta: number;
  timestamp: number;
  rank?: number | null;
}

export interface InventoryUpdate {
  quantities: QuantityMap;
  crafting: CraftingJob[];
  mastery_rank?: number;
  mastery_data?: Record<string, number>;
  changes: ChangeLogEntry[];
  warframe_running: boolean;
  scanned_at: number;
  consumed_suits?: string[];
  mods?: Record<string, { total: number; by_rank: Record<string, number> }>;
  socketed_shards?: Record<string, RawArchonShard[]>;
  forma_counts?: Record<string, number>;
  is_full_pass?: boolean;
  player_name?: string;
  companions?: ResolvedCompanion[];
}

export interface TrackedItem {
  unique_name: string;
  display_name: string;
  added_at: string;
}

export interface SnapshotPoint {
  date: string;
  quantity: number;
  change: number;
}
