import { useMemo, useState, type ReactNode } from "react";
import type { ColorSwatch, ResolvedCompanion, TraitValue } from "../types/inventory";
import type { InventoryItem } from "../types/items";
import ItemImg from "../ItemImg";

const COMPANIONS_CLASS = "flex min-h-0 flex-1 flex-col overflow-hidden";
const SUB_TABS_CLASS = "flex shrink-0 gap-0.5 border-b border-border px-3 py-1.5";
const SUB_TAB_CLASS =
  "cursor-pointer rounded-4 border px-3.5 py-0.75 text-12 transition-[background,color,border-color] duration-100 flex items-center gap-1.5";
const SUB_TAB_IDLE_CLASS = "border-border/60 bg-transparent text-muted hover:bg-white/6 hover:text-foreground";
const SUB_TAB_ACTIVE_CLASS = "border-accent bg-accent/15 text-accent";
const SUB_TAB_COUNT = "text-10 bg-accent/18 text-accent py-0.25 px-1.25 rounded-10 min-w-4.5 text-center";

const GRID_CLASS = "flex-1 overflow-y-auto p-3 grid gap-3 grid-cols-[repeat(auto-fill,minmax(260px,1fr))] content-start";
const EMPTY_CLASS = "flex-1 flex items-center justify-center text-muted text-13 p-6 text-center";

const CARD_CLASS = "bg-surface border border-border rounded-8 overflow-hidden flex flex-col";
const HEADER_CLASS = "p-3 border-b border-border";
const NAME_CLASS = "text-16 font-bold text-foreground truncate flex items-center gap-1.5";
const PUPPY_BADGE_CLASS = "text-9 font-semibold uppercase tracking-wide bg-accent/18 text-accent py-0.25 px-1.5 rounded-10 shrink-0";
const META_CLASS = "mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-12 text-muted";
const META_LABEL_CLASS = "font-semibold text-foreground/80";

const TABLE_ROW_GRID = "grid grid-cols-[100px_1fr]";
const TABLE_HEAD_CLASS = `${TABLE_ROW_GRID} bg-white/5 text-11 font-semibold uppercase tracking-wide text-muted px-3 py-1.5 border-b border-border`;
const ROW_CLASS = `${TABLE_ROW_GRID} items-center gap-2 px-3 py-1.25 border-b border-border/40 last:border-b-0 text-12`;
const ROW_LABEL_CLASS = "text-muted";
const ROW_VALUE_CLASS = "text-foreground font-medium truncate flex items-center gap-1.5";

type MainTab = "robotics" | "beasts" | "infested";

interface Props {
  companions: ResolvedCompanion[];
  inventory: Record<string, InventoryItem>;
}

// Robotic companion bodies (Sentinel powersuits, MOA heads, Hound heads) live in the
// general item catalog, not the pet-blob trait system — identified by path substring
// since their WFCD category ("Companions") is shared with Sentinel weapons, which
// these substrings don't match.
const ROBOTICS_KIND: { label: string; match: string }[] = [
  { label: "Sentinel", match: "/SentinelPowersuits/" },
  { label: "MOA", match: "/MoaPetParts/" },
  { label: "Hound", match: "/ZanukaPetParts/" },
];

interface RoboticsEntry {
  displayName: string;
  kind: string;
  item: InventoryItem;
}

// Shared by every clickable attribute cell below — copies the raw Lotus path
// (not the resolved display name) so it can be reported/added to
// kubrow_kavat_localization.json when it resolves to "Unknown".
function useCopyPath(path: string) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(path).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };
  return { copied, copy };
}

function Swatch({ swatch }: { swatch: ColorSwatch }) {
  const { copied, copy } = useCopyPath(swatch.path);
  return (
    <button
      type="button"
      className="flex items-center gap-1.5 min-w-0 truncate text-left cursor-pointer hover:text-accent"
      title={`Click to copy path: ${swatch.path}`}
      onClick={copy}
    >
      <span className="inline-block size-3 rounded-full border border-white/15 shrink-0" style={{ background: swatch.hex }} />
      <span className="truncate">{copied ? "✓ Copied path" : swatch.name}</span>
    </button>
  );
}

// A resolved-name + path attribute (body type, pattern, head/tail type).
// `trait` is `null`/`undefined` when the game data had no value at all for
// this slot — distinct from a resolved-but-uncatalogued "Unknown" name,
// which still carries a path and is still clickable.
function TraitCell({ trait }: { trait?: TraitValue | null }) {
  const { copied, copy } = useCopyPath(trait?.path ?? "");
  if (!trait) return <>Unknown</>;
  return (
    <button type="button" className="truncate text-left cursor-pointer hover:text-accent" title={`Click to copy path: ${trait.path}`} onClick={copy}>
      {copied ? "✓ Copied path" : trait.name}
    </button>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={ROW_CLASS}>
      <span className={ROW_LABEL_CLASS}>{label}</span>
      <span className={ROW_VALUE_CLASS}>{children}</span>
    </div>
  );
}

function CompanionCard({ companion }: { companion: ResolvedCompanion }) {
  const c = companion;
  const colorLabels = ["Base Color", "Secondary Color", "Tertiary Color", "Accent Color"];
  return (
    <div className={CARD_CLASS}>
      <div className={HEADER_CLASS}>
        <div className={NAME_CLASS}>
          {c.pet_name || c.breed_name}
          {c.is_puppy && <span className={PUPPY_BADGE_CLASS}>Puppy</span>}
        </div>
        <div className={META_CLASS}>
          <span><span className={META_LABEL_CLASS}>Breed:</span> {c.breed_name}</span>
          {c.gender && <span><span className={META_LABEL_CLASS}>Gender:</span> {c.gender}</span>}
          {c.size && <span><span className={META_LABEL_CLASS}>Size:</span> {c.size}</span>}
          {c.prints_remaining != null && <span><span className={META_LABEL_CLASS}>Prints:</span> {c.prints_remaining}</span>}
        </div>
      </div>
      <div className={TABLE_HEAD_CLASS}>
        <span>Trait</span>
        <span>Appearance</span>
      </div>
      <div>
        <Row label="Body type"><TraitCell trait={c.body_type} /></Row>
        {colorLabels.map((label, i) => (
          <Row key={label} label={label.replace(" Color", " color")}>{c.colors[i] ? <Swatch swatch={c.colors[i]!} /> : "Unknown"}</Row>
        ))}
        <Row label="Eye color">{c.eye_color ? <Swatch swatch={c.eye_color} /> : "Unknown"}</Row>
        <Row label="Pattern"><TraitCell trait={c.pattern} /></Row>
        {(c.head_type != null || c.tail_type != null) && (
          <>
            <Row label="Head type"><TraitCell trait={c.head_type} /></Row>
            <Row label="Tail type"><TraitCell trait={c.tail_type} /></Row>
          </>
        )}
      </div>
    </div>
  );
}

function RoboticsCard({ entry }: { entry: RoboticsEntry }) {
  const { displayName, kind, item } = entry;
  return (
    <div className={CARD_CLASS}>
      <div className={HEADER_CLASS}>
        <div className={NAME_CLASS}>
          <ItemImg imageName={item.image_name ?? undefined} category={item.category} size={28} />
          {displayName}
        </div>
        <div className={META_CLASS}>
          <span><span className={META_LABEL_CLASS}>Type:</span> {kind}</span>
          <span><span className={META_LABEL_CLASS}>Owned:</span> {item.quantity}</span>
        </div>
      </div>
    </div>
  );
}

const MAIN_TAB_LABEL: Record<MainTab, string> = {
  robotics: "Robotics",
  beasts: "Beasts",
  infested: "Infested",
};

export default function Companions({ companions, inventory }: Props) {
  const [tab, setTab] = useState<MainTab>("beasts");

  const beasts = useMemo(() => companions.filter(c => c.species === "kubrow" || c.species === "kavat"), [companions]);
  const infested = useMemo(() => companions.filter(c => c.species === "vulpaphyla" || c.species === "predasite"), [companions]);

  const robotics = useMemo(() => {
    const byPath = new Map<string, RoboticsEntry>();
    for (const [key, item] of Object.entries(inventory)) {
      if (item.quantity <= 0 || item.category !== "Companions") continue;
      const kind = ROBOTICS_KIND.find(k => item.unique_name.includes(k.match));
      if (!kind) continue;
      const prev = byPath.get(item.unique_name);
      if (!prev || key !== item.unique_name) {
        byPath.set(item.unique_name, { displayName: key, kind: kind.label, item });
      }
    }
    return [...byPath.values()].sort((a, b) => a.displayName.localeCompare(b.displayName));
  }, [inventory]);

  const list = tab === "beasts" ? beasts : tab === "infested" ? infested : [];

  return (
    <div className={COMPANIONS_CLASS}>
      <div className={SUB_TABS_CLASS}>
        {(["robotics", "beasts", "infested"] as MainTab[]).map(t => (
          <button key={t} className={`${SUB_TAB_CLASS} ${tab === t ? SUB_TAB_ACTIVE_CLASS : SUB_TAB_IDLE_CLASS}`} onClick={() => setTab(t)}>
            {MAIN_TAB_LABEL[t]}
            <span className={SUB_TAB_COUNT}>{t === "robotics" ? robotics.length : t === "beasts" ? beasts.length : infested.length}</span>
          </button>
        ))}
      </div>
      {tab === "robotics" ? (
        robotics.length === 0 ? (
          <div className={EMPTY_CLASS}>
            No Sentinels, MOAs, or Hounds found yet. Build or own one for it to show up here.
          </div>
        ) : (
          <div className={GRID_CLASS}>
            {robotics.map(entry => (
              <RoboticsCard key={entry.item.unique_name} entry={entry} />
            ))}
          </div>
        )
      ) : list.length === 0 ? (
        <div className={EMPTY_CLASS}>
          No {MAIN_TAB_LABEL[tab]} found yet. Open your Arsenal in-game (or connect the Companion API in Settings) to let FrameForge pick it up.
        </div>
      ) : (
        <div className={GRID_CLASS}>
          {list.map((c, i) => (
            <CompanionCard key={`${c.item_type}-${c.pet_name ?? i}`} companion={c} />
          ))}
        </div>
      )}
    </div>
  );
}
